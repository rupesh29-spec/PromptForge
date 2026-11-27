package com.promptforge.dto;

import java.time.Instant;

public record HealthResponse(
        String status,
        String application,
        String llmProvider,
        boolean llmDemoMode,
        String imageProvider,
        boolean imageDemoMode,
        String database,
        Instant timestamp
) {}
