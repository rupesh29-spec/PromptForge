package com.promptforge.service;

import com.promptforge.dto.PromptQualityScoreDto;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PromptScoringServiceTest {

    private final PromptScoringService scoringService = new PromptScoringService();

    @Test
    void shortBasicIdeaReceivesLowScoreAndActionableSuggestions() {
        PromptQualityScoreDto score = scoringService.score("A cat in space");

        assertTrue(score.overallScore() < 45, "Short prompt should score below 45");
        assertFalse(score.suggestions().isEmpty());
        assertEquals("D", score.grade());
    }

    @Test
    void detailedEngineeredPromptReceivesHighScore() {
        String detailed = "A majestic fluffy tabby astronaut cat floating weightlessly inside a glass orbital cupola, " +
                "cinematic digital art with rich surface textures and micro-details, dramatic golden rim lighting " +
                "and volumetric earthshine glow, low-angle wide shot 35mm anamorphic depth of field, " +
                "awe-inspiring serene atmosphere with suspended stardust";

        PromptQualityScoreDto score = scoringService.score(detailed);

        assertTrue(score.overallScore() >= 80, "Detailed prompt should score >= 80, was: " + score.overallScore());
        assertTrue(score.lightingDetails() >= 12);
        assertTrue(score.compositionDetails() >= 12);
        assertTrue(score.moodAtmosphere() >= 12);
    }
}
