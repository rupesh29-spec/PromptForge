package com.promptforge.dto;

import java.util.List;

public record OptimizedPromptVariationDto(
        String id,
        String variationType,
        String variationName,
        String optimizedPrompt,
        String styleDescription,
        PromptAnatomyDto anatomy,
        List<String> keyEnhancements,
        String explanation,
        PromptQualityScoreDto qualityScore,
        PromptComparisonDto comparison
) {}
