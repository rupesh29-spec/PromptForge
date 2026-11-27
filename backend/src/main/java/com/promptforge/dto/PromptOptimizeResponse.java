package com.promptforge.dto;

import java.time.Instant;
import java.util.List;

public record PromptOptimizeResponse(
        String id,
        String originalPrompt,
        String style,
        String mood,
        String lighting,
        String aspectRatio,
        PromptQualityScoreDto originalScore,
        List<OptimizedPromptVariationDto> variations,
        List<GeneratedImageDto> images,
        boolean demoMode,
        String llmProvider,
        Instant createdAt
) {}
