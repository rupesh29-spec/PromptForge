package com.promptforge.dto;

import java.time.Instant;

public record GeneratedImageDto(
        String id,
        String optimizationId,
        String variationId,
        String variationName,
        String promptUsed,
        String imageUrl,
        String aspectRatio,
        String style,
        String provider,
        boolean demoMode,
        String revisedPrompt,
        Instant createdAt
) {}
