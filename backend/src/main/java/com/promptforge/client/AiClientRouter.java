package com.promptforge.client;

import com.promptforge.config.AiProviderProperties;
import org.springframework.stereotype.Component;

@Component
public class AiClientRouter {

    private final AiProviderProperties properties;
    private final OpenAiCompatibleLlmClient openAiLlmClient;
    private final DemoLlmClient demoLlmClient;
    private final OpenAiImageClient openAiImageClient;
    private final StabilityAiImageClient stabilityAiImageClient;
    private final FluxImageClient fluxImageClient;
    private final DemoImageClient demoImageClient;

    public AiClientRouter(
            AiProviderProperties properties,
            OpenAiCompatibleLlmClient openAiLlmClient,
            DemoLlmClient demoLlmClient,
            OpenAiImageClient openAiImageClient,
            StabilityAiImageClient stabilityAiImageClient,
            FluxImageClient fluxImageClient,
            DemoImageClient demoImageClient
    ) {
        this.properties = properties;
        this.openAiLlmClient = openAiLlmClient;
        this.demoLlmClient = demoLlmClient;
        this.openAiImageClient = openAiImageClient;
        this.stabilityAiImageClient = stabilityAiImageClient;
        this.fluxImageClient = fluxImageClient;
        this.demoImageClient = demoImageClient;
    }

    public LlmClient resolveLlmClient() {
        String configured = properties.llm().provider();
        if ("demo".equalsIgnoreCase(configured)) {
            return demoLlmClient;
        }
        if (openAiLlmClient.isAvailable()) {
            return openAiLlmClient;
        }
        return demoLlmClient;
    }

    public ImageGenerationClient resolveImageClient() {
        String configured = properties.image().provider();
        if ("demo".equalsIgnoreCase(configured)) {
            return demoImageClient;
        }
        if ("stability".equalsIgnoreCase(configured) && stabilityAiImageClient.isAvailable()) {
            return stabilityAiImageClient;
        }
        if ("flux".equalsIgnoreCase(configured) && fluxImageClient.isAvailable()) {
            return fluxImageClient;
        }
        if ("openai".equalsIgnoreCase(configured) && openAiImageClient.isAvailable()) {
            return openAiImageClient;
        }
        // "auto" fallback order: OpenAI -> Demo
        if ("auto".equalsIgnoreCase(configured) || configured == null || configured.isBlank()) {
            if (openAiImageClient.isAvailable()) {
                return openAiImageClient;
            }
        }
        return demoImageClient;
    }
}
