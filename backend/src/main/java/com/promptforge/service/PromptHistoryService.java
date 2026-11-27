package com.promptforge.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.promptforge.dto.GeneratedImageDto;
import com.promptforge.dto.OptimizedPromptVariationDto;
import com.promptforge.dto.PromptHistoryItemDto;
import com.promptforge.dto.PromptOptimizeResponse;
import com.promptforge.dto.PromptQualityScoreDto;
import com.promptforge.exception.ResourceNotFoundException;
import com.promptforge.model.PromptOptimizationRecord;
import com.promptforge.repository.GeneratedImageRepository;
import com.promptforge.repository.PromptOptimizationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PromptHistoryService {

    private final PromptOptimizationRepository optimizationRepository;
    private final GeneratedImageRepository imageRepository;
    private final ImageGenerationService imageGenerationService;
    private final ObjectMapper objectMapper;

    public PromptHistoryService(
            PromptOptimizationRepository optimizationRepository,
            GeneratedImageRepository imageRepository,
            ImageGenerationService imageGenerationService,
            ObjectMapper objectMapper
    ) {
        this.optimizationRepository = optimizationRepository;
        this.imageRepository = imageRepository;
        this.imageGenerationService = imageGenerationService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<PromptHistoryItemDto> listHistory() {
        return optimizationRepository.findTop30ByOrderByCreatedAtDesc()
                .stream()
                .map(record -> {
                    List<OptimizedPromptVariationDto> vars = parseVariations(record.getVariationsJson());
                    int bestScore = vars.stream()
                            .mapToInt(v -> v.qualityScore() != null ? v.qualityScore().overallScore() : 0)
                            .max()
                            .orElse(0);
                    int imageCount = imageRepository.findByOptimizationRefIdOrderByCreatedAtAsc(record.getId()).size();
                    return new PromptHistoryItemDto(
                            record.getId(),
                            record.getOriginalPrompt(),
                            record.getStyle(),
                            record.getMood(),
                            record.getLighting(),
                            record.getAspectRatio(),
                            record.getOriginalOverallScore(),
                            bestScore,
                            vars.size(),
                            imageCount,
                            record.isDemoMode(),
                            record.getCreatedAt()
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public PromptOptimizeResponse getById(String id) {
        PromptOptimizationRecord record = optimizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Optimization session not found: " + id));

        PromptQualityScoreDto originalScore = parseScore(record.getOriginalScoreJson());
        List<OptimizedPromptVariationDto> variations = parseVariations(record.getVariationsJson());
        List<GeneratedImageDto> images = imageRepository.findByOptimizationRefIdOrderByCreatedAtAsc(id)
                .stream()
                .map(imageGenerationService::toDto)
                .toList();

        return new PromptOptimizeResponse(
                record.getId(),
                record.getOriginalPrompt(),
                record.getStyle(),
                record.getMood(),
                record.getLighting(),
                record.getAspectRatio(),
                originalScore,
                variations,
                images,
                record.isDemoMode(),
                record.getLlmProvider(),
                record.getCreatedAt()
        );
    }

    @Transactional
    public void deleteById(String id) {
        if (!optimizationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Optimization session not found: " + id);
        }
        optimizationRepository.deleteById(id);
    }

    private PromptQualityScoreDto parseScore(String json) {
        try {
            return objectMapper.readValue(json, PromptQualityScoreDto.class);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to deserialize prompt quality score.", ex);
        }
    }

    private List<OptimizedPromptVariationDto> parseVariations(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to deserialize prompt variations.", ex);
        }
    }
}
