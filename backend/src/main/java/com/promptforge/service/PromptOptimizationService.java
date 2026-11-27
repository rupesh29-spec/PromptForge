package com.promptforge.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.promptforge.client.AiClientRouter;
import com.promptforge.client.LlmClient;
import com.promptforge.client.LlmClient.GeneratedVariation;
import com.promptforge.dto.OptimizedPromptVariationDto;
import com.promptforge.dto.PromptComparisonDto;
import com.promptforge.dto.PromptOptimizeRequest;
import com.promptforge.dto.PromptOptimizeResponse;
import com.promptforge.dto.PromptQualityScoreDto;
import com.promptforge.model.PromptOptimizationRecord;
import com.promptforge.repository.PromptOptimizationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class PromptOptimizationService {

    private static final Logger log = LoggerFactory.getLogger(PromptOptimizationService.class);

    private final AiClientRouter aiClientRouter;
    private final PromptScoringService scoringService;
    private final PromptComparisonService comparisonService;
    private final PromptOptimizationRepository repository;
    private final ObjectMapper objectMapper;

    public PromptOptimizationService(
            AiClientRouter aiClientRouter,
            PromptScoringService scoringService,
            PromptComparisonService comparisonService,
            PromptOptimizationRepository repository,
            ObjectMapper objectMapper
    ) {
        this.aiClientRouter = aiClientRouter;
        this.scoringService = scoringService;
        this.comparisonService = comparisonService;
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public PromptOptimizeResponse optimize(PromptOptimizeRequest request) {
        String originalPrompt = request.idea().trim();
        String aspectRatio = request.resolvedAspectRatio();

        LlmClient llmClient = aiClientRouter.resolveLlmClient();
        log.info("Optimizing prompt via provider='{}' (demoMode={})", llmClient.providerName(), llmClient.isDemoMode());

        PromptQualityScoreDto originalScore = scoringService.score(originalPrompt);
        List<GeneratedVariation> rawVariations = llmClient.generateVariations(request);

        List<OptimizedPromptVariationDto> variations = new ArrayList<>();
        for (GeneratedVariation variation : rawVariations) {
            PromptQualityScoreDto varScore = scoringService.score(variation.optimizedPrompt());
            PromptComparisonDto comparison = comparisonService.compare(
                    originalPrompt,
                    variation.optimizedPrompt(),
                    variation.anatomy()
            );

            variations.add(new OptimizedPromptVariationDto(
                    UUID.randomUUID().toString(),
                    variation.variationType(),
                    variation.variationName(),
                    variation.optimizedPrompt(),
                    variation.styleDescription(),
                    variation.anatomy(),
                    variation.keyEnhancements(),
                    variation.explanation(),
                    varScore,
                    comparison
            ));
        }

        String optimizationId = UUID.randomUUID().toString();
        Instant now = Instant.now();

        PromptOptimizationRecord record = new PromptOptimizationRecord();
        record.setId(optimizationId);
        record.setOriginalPrompt(originalPrompt);
        record.setStyle(request.style().trim());
        record.setMood(request.mood() != null ? request.mood().trim() : null);
        record.setLighting(request.lighting() != null ? request.lighting().trim() : null);
        record.setAspectRatio(aspectRatio);
        record.setOriginalOverallScore(originalScore.overallScore());
        record.setOriginalScoreJson(toJson(originalScore));
        record.setVariationsJson(toJson(variations));
        record.setDemoMode(llmClient.isDemoMode());
        record.setLlmProvider(llmClient.providerName());
        record.setCreatedAt(now);

        repository.save(record);

        return new PromptOptimizeResponse(
                optimizationId,
                originalPrompt,
                request.style().trim(),
                record.getMood(),
                record.getLighting(),
                aspectRatio,
                originalScore,
                variations,
                List.of(),
                llmClient.isDemoMode(),
                llmClient.providerName(),
                now
        );
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Failed to serialize optimization data.", ex);
        }
    }
}
