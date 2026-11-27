package com.promptforge.dto;

import java.util.List;

public record PromptComparisonDto(
        String originalPrompt,
        String optimizedPrompt,
        List<String> addedSubjectDetails,
        List<String> addedEnvironmentalDetails,
        List<String> styleEnhancements,
        List<String> lightingEnhancements,
        List<String> compositionImprovements,
        List<String> moodEnhancements,
        List<InfluenceExplanation> influenceExplanations,
        List<DiffSegment> diffSegments
) {
    public record InfluenceExplanation(
            String category,
            String addition,
            String visualImpact
    ) {}

    public record DiffSegment(
            String text,
            String type // "unchanged" | "added"
    ) {}
}
