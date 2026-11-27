package com.promptforge.dto;

import java.util.List;

public record PromptQualityScoreDto(
        int overallScore,
        String grade,
        int subjectClarity,
        int styleSpecificity,
        int lightingDetails,
        int compositionDetails,
        int moodAtmosphere,
        List<String> suggestions
) {}
