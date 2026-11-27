package com.promptforge.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ImageGenerateRequest(
        String optimizationId,
        String variationId,
        String variationName,

        @NotBlank(message = "Prompt cannot be empty.")
        @Size(min = 3, max = 4000, message = "Prompt must be between 3 and 4000 characters.")
        String prompt,

        String style,
        String mood,
        String lighting,

        @Pattern(regexp = "^(1:1|16:9|9:16|4:3)$", message = "Aspect ratio must be one of 1:1, 16:9, 9:16, or 4:3.")
        String aspectRatio
) {
    public String resolvedAspectRatio() {
        return (aspectRatio == null || aspectRatio.isBlank()) ? "1:1" : aspectRatio.trim();
    }
}
