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
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class StabilityAiImageClient implements ImageGenerationClient {

    private static final Logger log = LoggerFactory.getLogger(StabilityAiImageClient.class);

    private final RestClient restClient;
    private final AiProviderProperties properties;
    private final ObjectMapper objectMapper;

    public StabilityAiImageClient(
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
        return "stability-ai";
    }

    @Override
    public boolean isDemoMode() {
        return false;
    }

    @Override
    public boolean isAvailable() {
        return "stability".equalsIgnoreCase(properties.image().provider())
                && properties.image().hasApiKey();
    }

    @Override
    public ImageResult generate(ImageGenerateRequest request) {
        if (!properties.image().hasApiKey()) {
            throw new ProviderException("Stability AI API key is not configured.");
        }

        String baseUrl = (properties.image().baseUrl() != null && !properties.image().baseUrl().isBlank())
                ? properties.image().baseUrl().replaceAll("/+$", "")
                : "https://api.stability.ai";
        String endpoint = baseUrl + "/v2beta/stable-image/generate/core";

        MultiValueMap<String, Object> form = new LinkedMultiValueMap<>();
        form.add("prompt", request.prompt());
        form.add("aspect_ratio", request.resolvedAspectRatio());
        form.add("output_format", "png");

        try {
            log.info("Generating image via Stability AI endpoint {}", endpoint);
            String raw = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .header("Authorization", "Bearer " + properties.image().apiKey())
                    .header("Accept", "application/json")
                    .body(form)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(raw);
            String base64 = root.path("image").asText("");
            if (base64.isBlank()) {
                throw new ProviderException("Stability AI response did not include an image payload.");
            }
            return new ImageResult("data:image/png;base64," + base64, providerName(), false, null);
        } catch (RestClientException ex) {
            throw new ProviderException("Stability AI image generation failed: " + ex.getMessage(), ex);
        } catch (ProviderException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ProviderException("Failed to parse Stability AI response.", ex);
        }
    }
}
