package com.promptforge.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "promptforge.ai")
public record AiProviderProperties(
        LlmProperties llm,
        ImageProperties image
) {
    public record LlmProperties(
            String provider,
            String apiKey,
            String baseUrl,
            String model,
            int connectTimeoutMs,
            int readTimeoutMs
    ) {
        public boolean hasApiKey() {
            return apiKey != null && !apiKey.isBlank();
        }
    }

    public record ImageProperties(
            String provider,
            String apiKey,
            String baseUrl,
            String model,
            int connectTimeoutMs,
            int readTimeoutMs
    ) {
        public boolean hasApiKey() {
            return apiKey != null && !apiKey.isBlank();
        }
    }
}
