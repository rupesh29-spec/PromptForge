package com.promptforge.dto;

import java.time.Instant;

public record PromptHistoryItemDto(
        String id,
        String originalPrompt,
        String style,
        String mood,
        String lighting,
        String aspectRatio,
        int originalScore,
        int bestOptimizedScore,
        int variationCount,
        int imageCount,
        boolean demoMode,
        Instant createdAt
) {}
