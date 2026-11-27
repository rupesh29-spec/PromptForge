package com.promptforge.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.promptforge.config.AiProviderProperties;
import com.promptforge.dto.PromptAnatomyDto;
import com.promptforge.dto.PromptOptimizeRequest;
import com.promptforge.exception.ProviderException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Component
public class OpenAiCompatibleLlmClient implements LlmClient {

    private static final Logger log = LoggerFactory.getLogger(OpenAiCompatibleLlmClient.class);

    private final RestClient restClient;
    private final AiProviderProperties properties;
    private final ObjectMapper objectMapper;

    public OpenAiCompatibleLlmClient(
            @Qualifier("llmRestClient") RestClient restClient,
            AiProviderProperties properties,
            ObjectMapper objectMapper
    ) {
        this.restClient = restClient;
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    @Override
    public String providerName() {
        return "openai-compatible (" + properties.llm().model() + ")";
    }

    @Override
    public boolean isDemoMode() {
        return false;
    }

    @Override
    public boolean isAvailable() {
        String configured = properties.llm().provider();
        if ("demo".equalsIgnoreCase(configured)) {
            return false;
        }
        return properties.llm().hasApiKey();
    }

    @Override
    public List<GeneratedVariation> generateVariations(PromptOptimizeRequest request) {
        if (!isAvailable()) {
            throw new ProviderException("LLM API key is not configured.");
        }

        String baseUrl = properties.llm().baseUrl().replaceAll("/+$", "");
        String endpoint = baseUrl + "/chat/completions";

        String systemPrompt = """
                You are PromptForge, a principal AI prompt engineer specializing in text-to-image generation (FLUX, Midjourney, DALL-E 3, Stable Diffusion 3.5).
                Transform the user's simple idea into 3 meaningfully distinct, production-grade image prompts:
                1. variationType: "REALISTIC" — Variation 1: Photorealistic/documentary or physically grounded interpretation.
                2. variationType: "ARTISTIC" — Variation 2: Expressive, stylized, painterly or sculptural fine-art interpretation.
                3. variationType: "CINEMATIC" — Variation 3: Dramatic film-still interpretation with storytelling, dynamic camera blocking, and atmospheric depth.

                Honor the user's selected visual style, optional mood, optional lighting, and aspect ratio while making each variation genuinely distinct—not just swapping a few adjectives.
                Each prompt MUST weave together:
                1. Subject description
                2. Environment and background
                3. Artistic style
                4. Lighting
                5. Composition and camera angle
                6. Mood and atmosphere
                7. Details and textures

                Return ONLY valid JSON matching this exact schema:
                {
                  "variations": [
                    {
                      "variationType": "REALISTIC" | "ARTISTIC" | "CINEMATIC",
                      "variationName": "string",
                      "optimizedPrompt": "string (rich 65-110 word prompt ready for image models)",
                      "styleDescription": "string (1 concise sentence describing visual approach)",
                      "anatomy": {
                        "subject": "string",
                        "environment": "string",
                        "artisticStyle": "string",
                        "lighting": "string",
                        "composition": "string",
                        "mood": "string",
                        "detailsAndTextures": "string"
                      },
                      "keyEnhancements": ["string", "string", "string", "string"],
                      "explanation": "string (2-3 sentences explaining why this prompt produces a far stronger image)"
                    }
                  ]
                }
                """;

        String userPrompt = String.format(
                "Idea: %s%nPreferred Visual Style: %s%nMood: %s%nLighting Preference: %s%nAspect Ratio: %s",
                request.idea(),
                request.style(),
                request.mood() == null || request.mood().isBlank() ? "Auto-select fitting mood" : request.mood(),
                request.lighting() == null || request.lighting().isBlank() ? "Auto-select fitting lighting" : request.lighting(),
                request.resolvedAspectRatio()
        );

        Map<String, Object> body = Map.of(
                "model", properties.llm().model(),
                "temperature", 0.85,
                "response_format", Map.of("type", "json_object"),
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        try {
            log.info("Calling LLM endpoint {} with model {}", endpoint, properties.llm().model());
            String rawResponse = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Bearer " + properties.llm().apiKey())
                    .body(body)
                    .retrieve()
                    .body(String.class);

            return parseResponse(rawResponse);
        } catch (RestClientException ex) {
            throw new ProviderException("Failed to call LLM API: " + ex.getMessage(), ex);
        }
    }

    private List<GeneratedVariation> parseResponse(String rawResponse) {
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            String content = root.path("choices").path(0).path("message").path("content").asText();
            if (content == null || content.isBlank()) {
                throw new ProviderException("LLM returned an empty response.");
            }
            String cleanedJson = stripCodeFences(content);
            JsonNode payload = objectMapper.readTree(cleanedJson);
            JsonNode variationsNode = payload.path("variations");
            if (!variationsNode.isArray() || variationsNode.size() < 3) {
                throw new ProviderException("LLM response did not contain 3 prompt variations.");
            }

            List<GeneratedVariation> results = new ArrayList<>();
            for (int i = 0; i < 3; i++) {
                JsonNode node = variationsNode.get(i);
                JsonNode anatomyNode = node.path("anatomy");
                PromptAnatomyDto anatomy = new PromptAnatomyDto(
                        anatomyNode.path("subject").asText(""),
                        anatomyNode.path("environment").asText(""),
                        anatomyNode.path("artisticStyle").asText(""),
                        anatomyNode.path("lighting").asText(""),
                        anatomyNode.path("composition").asText(""),
                        anatomyNode.path("mood").asText(""),
                        anatomyNode.path("detailsAndTextures").asText("")
                );
                List<String> enhancements = new ArrayList<>();
                node.path("keyEnhancements").forEach(item -> enhancements.add(item.asText()));

                results.add(new GeneratedVariation(
                        node.path("variationType").asText(defaultType(i)),
                        node.path("variationName").asText(defaultName(i)),
                        node.path("optimizedPrompt").asText(),
                        node.path("styleDescription").asText(),
                        anatomy,
                        enhancements,
                        node.path("explanation").asText()
                ));
            }
            return results;
        } catch (ProviderException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ProviderException("Unable to parse structured prompt variations from LLM response.", ex);
        }
    }

    private String stripCodeFences(String content) {
        String trimmed = content.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
        }
        return trimmed.trim();
    }

    private String defaultType(int index) {
        return switch (index) {
            case 0 -> "REALISTIC";
            case 1 -> "ARTISTIC";
            default -> "CINEMATIC";
        };
    }

    private String defaultName(int index) {
        return switch (index) {
            case 0 -> "Realistic Interpretation";
            case 1 -> "Artistic Interpretation";
            default -> "Cinematic Interpretation";
        };
    }
}
