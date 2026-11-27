package com.promptforge.service;

import com.promptforge.dto.PromptAnatomyDto;
import com.promptforge.dto.PromptComparisonDto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PromptComparisonServiceTest {

    private final PromptComparisonService comparisonService = new PromptComparisonService();

    @Test
    void buildsStructuredEnhancementsAndDiffSegments() {
        PromptAnatomyDto anatomy = new PromptAnatomyDto(
                "fluffy ginger cat in vintage brass diving helmet",
                "drifting above glowing violet nebula clouds",
                "cinematic digital art with painterly color grading",
                "dramatic amber rim lighting, soft cosmic bounce light",
                "low-angle wide shot in 16:9, shallow depth of field",
                "awe-inspiring and serene",
                "fine fur strands, reflective visor glass"
        );

        String optimized = "fluffy ginger cat in vintage brass diving helmet, drifting above glowing violet nebula clouds, " +
                "cinematic digital art with painterly color grading, dramatic amber rim lighting, low-angle wide shot in 16:9, awe-inspiring and serene";

        PromptComparisonDto comparison = comparisonService.compare("A cat in space", optimized, anatomy);

        assertEquals("A cat in space", comparison.originalPrompt());
        assertFalse(comparison.addedSubjectDetails().isEmpty());
        assertFalse(comparison.addedEnvironmentalDetails().isEmpty());
        assertFalse(comparison.lightingEnhancements().isEmpty());
        assertFalse(comparison.influenceExplanations().isEmpty());
        assertTrue(comparison.diffSegments().stream().anyMatch(s -> "added".equals(s.type())));
    }
}
