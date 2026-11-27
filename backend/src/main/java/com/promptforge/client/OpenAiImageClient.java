package com.promptforge.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.promptforge.config.AiProviderProperties;
import com.promptforge.dto.ImageGenerateRequest;
import com.promptforge.exception.ProviderException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Map;

@Component
public class OpenAiImageClient implements ImageGenerationClient {

    private static final Logger log = LoggerFactory.getLogger(OpenAiImageClient.class);

    private final RestClient restClient;
    private final AiProviderProperties properties;
    private final ObjectMapper objectMapper;

    public OpenAiImageClient(
            @Qualifier("imageRestClient") RestClient restClient,
            AiProviderProperties properties,
            ObjectMapper objectMapper
    ) {
        this.restClient = restClient;
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    @Override
    public String providerName() {
        return "openai (" + resolveModel() + ")";
    }

    @Override
    public boolean isDemoMode() {
        return false;
    }

    @Override
    public boolean isAvailable() {
        return resolveApiKey() != null;
    }

    @Override
    public ImageResult generate(ImageGenerateRequest request) {
        String apiKey = resolveApiKey();
        if (apiKey == null) {
            throw new ProviderException("OpenAI image API key is not configured.");
        }

        String baseUrl = (properties.image().baseUrl() != null && !properties.image().baseUrl().isBlank())
                ? properties.image().baseUrl().replaceAll("/+$", "")
                : "https://api.openai.com/v1";
        String endpoint = baseUrl + "/images/generations";

        Map<String, Object> body = Map.of(
                "model", resolveModel(),
                "prompt", request.prompt(),
                "n", 1,
                "size", mapAspectRatioToSize(request.resolvedAspectRatio())
        );

        try {
            log.info("Generating image via OpenAI endpoint {} model {}", endpoint, resolveModel());
            String raw = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Bearer " + apiKey)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(raw);
            JsonNode first = root.path("data").path(0);
            String url = first.path("url").asText("");
            if (url.isBlank()) {
                String b64 = first.path("b64_json").asText("");
                if (!b64.isBlank()) {
                    url = "data:image/png;base64," + b64;
                }
            }
            if (url.isBlank()) {
                throw new ProviderException("OpenAI image response did not contain an image URL or base64 payload.");
            }
            String revised = first.path("revised_prompt").asText(null);
            return new ImageResult(url, providerName(), false, revised);
        } catch (RestClientException ex) {
            throw new ProviderException("OpenAI image generation failed: " + ex.getMessage(), ex);
        } catch (ProviderException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ProviderException("Failed to parse OpenAI image response.", ex);
        }
    }

    private String resolveApiKey() {
        if (properties.image().hasApiKey()) {
            return properties.image().apiKey();
        }
        if (properties.llm().hasApiKey() && isOpenAiBaseUrl()) {
            return properties.llm().apiKey();
        }
        return null;
    }

    private boolean isOpenAiBaseUrl() {
        String url = properties.llm().baseUrl();
        return url != null && url.contains("openai.com");
    }

    private String resolveModel() {
        String model = properties.image().model();
        return (model == null || model.isBlank()) ? "dall-e-3" : model;
    }

    private String mapAspectRatioToSize(String aspectRatio) {
        return switch (aspectRatio) {
            case "16:9", "4:3" -> "1792x1024";
            case "9:16" -> "1024x1792";
            default -> "1024x1024";
        };
    }
}
