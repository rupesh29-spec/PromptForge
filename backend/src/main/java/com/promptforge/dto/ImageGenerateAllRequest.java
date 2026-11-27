package com.promptforge.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record ImageGenerateAllRequest(
        String optimizationId,
        String style,
        String mood,
        String lighting,

        @Pattern(regexp = "^(1:1|16:9|9:16|4:3)$", message = "Aspect ratio must be one of 1:1, 16:9, 9:16, or 4:3.")
        String aspectRatio,

        @NotEmpty(message = "At least one prompt variation is required.")
        @Valid
        List<VariationImageInput> variations
) {
    public String resolvedAspectRatio() {
        return (aspectRatio == null || aspectRatio.isBlank()) ? "1:1" : aspectRatio.trim();
    }

    public record VariationImageInput(
            String variationId,
            String variationName,
            @jakarta.validation.constraints.NotBlank(message = "Variation prompt is required.")
            String prompt
    ) {}
}
