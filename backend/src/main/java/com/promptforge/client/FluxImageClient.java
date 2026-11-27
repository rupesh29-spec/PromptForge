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
public class FluxImageClient implements ImageGenerationClient {

    private static final Logger log = LoggerFactory.getLogger(FluxImageClient.class);

    private final RestClient restClient;
    private final AiProviderProperties properties;
    private final ObjectMapper objectMapper;

    public FluxImageClient(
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
        return "flux";
    }

    @Override
    public boolean isDemoMode() {
        return false;
    }

    @Override
    public boolean isAvailable() {
        return "flux".equalsIgnoreCase(properties.image().provider())
                && properties.image().hasApiKey();
    }

    @Override
    public ImageResult generate(ImageGenerateRequest request) {
        if (!properties.image().hasApiKey()) {
            throw new ProviderException("FLUX API key is not configured.");
        }

        String endpoint = (properties.image().baseUrl() != null && !properties.image().baseUrl().isBlank())
                ? properties.image().baseUrl()
                : "https://fal.run/fal-ai/flux/schnell";

        String imageSize = switch (request.resolvedAspectRatio()) {
            case "16:9" -> "landscape_16_9";
            case "9:16" -> "portrait_16_9";
            case "4:3" -> "landscape_4_3";
            default -> "square_hd";
        };

        Map<String, Object> body = Map.of(
                "prompt", request.prompt(),
                "image_size", imageSize,
                "num_images", 1
        );

        try {
            log.info("Generating image via FLUX endpoint {}", endpoint);
            String raw = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("Authorization", "Key " + properties.image().apiKey())
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(raw);
            String url = root.path("images").path(0).path("url").asText("");
            if (url.isBlank()) {
                url = root.path("image").path("url").asText("");
            }
            if (url.isBlank()) {
                throw new ProviderException("FLUX response did not contain an image URL.");
            }
            return new ImageResult(url, providerName(), false, null);
        } catch (RestClientException ex) {
            throw new ProviderException("FLUX image generation failed: " + ex.getMessage(), ex);
        } catch (ProviderException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ProviderException("Failed to parse FLUX image response.", ex);
        }
    }
}
