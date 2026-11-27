package com.promptforge.client;

import com.promptforge.dto.ImageGenerateRequest;

public interface ImageGenerationClient {

    String providerName();

    boolean isDemoMode();

    boolean isAvailable();

    ImageResult generate(ImageGenerateRequest request);

    record ImageResult(
            String imageUrl,
            String provider,
            boolean demoMode,
            String revisedPrompt
    ) {}
}
