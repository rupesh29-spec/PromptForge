package com.promptforge.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PromptOptimizeRequest(
        @NotBlank(message = "Please enter an image idea.")
        @Size(min = 3, max = 1000, message = "Image idea must be between 3 and 1000 characters.")
        String idea,

        @NotBlank(message = "Please select a visual style.")
        String style,

        @Size(max = 120, message = "Mood must be under 120 characters.")
        String mood,

        @Size(max = 120, message = "Lighting preference must be under 120 characters.")
        String lighting,

        @Pattern(regexp = "^(1:1|16:9|9:16|4:3)$", message = "Aspect ratio must be one of 1:1, 16:9, 9:16, or 4:3.")
        String aspectRatio
) {
    public String resolvedAspectRatio() {
        return (aspectRatio == null || aspectRatio.isBlank()) ? "1:1" : aspectRatio.trim();
    }
}
