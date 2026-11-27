package com.promptforge.client;

import com.promptforge.dto.PromptAnatomyDto;
import com.promptforge.dto.PromptOptimizeRequest;

import java.util.List;

public interface LlmClient {

    String providerName();

    boolean isDemoMode();

    boolean isAvailable();

    List<GeneratedVariation> generateVariations(PromptOptimizeRequest request);

    record GeneratedVariation(
            String variationType,
            String variationName,
            String optimizedPrompt,
            String styleDescription,
            PromptAnatomyDto anatomy,
            List<String> keyEnhancements,
            String explanation
    ) {}
}
