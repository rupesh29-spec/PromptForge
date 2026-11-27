package com.promptforge.service;

import com.promptforge.dto.PromptOptimizeRequest;
import com.promptforge.dto.PromptOptimizeResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class PromptOptimizationServiceTest {

    @Autowired
    private PromptOptimizationService optimizationService;

    @Test
    void optimizesIdeaIntoThreeDistinctScoredVariations() {
        PromptOptimizeRequest request = new PromptOptimizeRequest(
                "A cat in space",
                "Cinematic",
                "Awe-inspiring",
                "Volumetric rim light",
                "16:9"
        );

        PromptOptimizeResponse response = optimizationService.optimize(request);

        assertNotNull(response.id());
        assertEquals(3, response.variations().size());
        assertTrue(response.variations().stream().allMatch(v ->
                v.qualityScore().overallScore() > response.originalScore().overallScore()
        ));
        assertEquals("REALISTIC", response.variations().get(0).variationType());
        assertEquals("ARTISTIC", response.variations().get(1).variationType());
        assertEquals("CINEMATIC", response.variations().get(2).variationType());
    }
}
