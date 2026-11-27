package com.promptforge.service;

import com.promptforge.client.AiClientRouter;
import com.promptforge.client.ImageGenerationClient;
import com.promptforge.client.ImageGenerationClient.ImageResult;
import com.promptforge.dto.GeneratedImageDto;
import com.promptforge.dto.ImageGenerateAllRequest;
import com.promptforge.dto.ImageGenerateRequest;
import com.promptforge.model.GeneratedImageRecord;
import com.promptforge.model.PromptOptimizationRecord;
import com.promptforge.repository.GeneratedImageRepository;
import com.promptforge.repository.PromptOptimizationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class ImageGenerationService {

    private static final Logger log = LoggerFactory.getLogger(ImageGenerationService.class);

    private final AiClientRouter aiClientRouter;
    private final GeneratedImageRepository imageRepository;
    private final PromptOptimizationRepository optimizationRepository;

    public ImageGenerationService(
            AiClientRouter aiClientRouter,
            GeneratedImageRepository imageRepository,
            PromptOptimizationRepository optimizationRepository
    ) {
        this.aiClientRouter = aiClientRouter;
        this.imageRepository = imageRepository;
        this.optimizationRepository = optimizationRepository;
    }

    @Transactional
    public GeneratedImageDto generateSingle(ImageGenerateRequest request) {
        ImageGenerationClient client = aiClientRouter.resolveImageClient();
        log.info("Generating image via provider='{}' (demoMode={})", client.providerName(), client.isDemoMode());

        ImageResult result = client.generate(request);
        GeneratedImageRecord record = new GeneratedImageRecord();
        record.setId(UUID.randomUUID().toString());
        record.setOptimizationRefId(request.optimizationId());
        record.setVariationId(request.variationId());
        record.setVariationName(request.variationName() != null ? request.variationName() : "Custom Prompt");
        record.setPromptUsed(request.prompt().trim());
        record.setImageUrl(result.imageUrl());
        record.setAspectRatio(request.resolvedAspectRatio());
        record.setStyle(request.style() != null ? request.style() : "Custom");
        record.setProvider(result.provider());
        record.setDemoMode(result.demoMode());
        record.setRevisedPrompt(result.revisedPrompt());
        record.setCreatedAt(Instant.now());

        if (request.optimizationId() != null && !request.optimizationId().isBlank()) {
            PromptOptimizationRecord parent = optimizationRepository.findById(request.optimizationId()).orElse(null);
            record.setOptimization(parent);
        }

        imageRepository.save(record);
        return toDto(record);
    }

    @Transactional
    public List<GeneratedImageDto> generateAll(ImageGenerateAllRequest request) {
        List<GeneratedImageDto> results = new ArrayList<>();
        for (ImageGenerateAllRequest.VariationImageInput input : request.variations()) {
            ImageGenerateRequest singleRequest = new ImageGenerateRequest(
                    request.optimizationId(),
                    input.variationId(),
                    input.variationName(),
                    input.prompt(),
                    request.style(),
                    request.mood(),
                    request.lighting(),
                    request.resolvedAspectRatio()
            );
            results.add(generateSingle(singleRequest));
        }
        return results;
    }

    @Transactional(readOnly = true)
    public List<GeneratedImageDto> getGallery(String search, String style) {
        List<GeneratedImageRecord> all = imageRepository.findTop60ByOrderByCreatedAtDesc();
        String q = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String styleFilter = style == null ? "" : style.trim().toLowerCase(Locale.ROOT);

        return all.stream()
                .filter(img -> q.isEmpty()
                        || (img.getPromptUsed() != null && img.getPromptUsed().toLowerCase(Locale.ROOT).contains(q))
                        || (img.getVariationName() != null && img.getVariationName().toLowerCase(Locale.ROOT).contains(q))
                        || (img.getStyle() != null && img.getStyle().toLowerCase(Locale.ROOT).contains(q)))
                .filter(img -> styleFilter.isEmpty() || "all".equals(styleFilter)
                        || (img.getStyle() != null && img.getStyle().equalsIgnoreCase(styleFilter)))
                .map(this::toDto)
                .toList();
    }

    public GeneratedImageDto toDto(GeneratedImageRecord record) {
        return new GeneratedImageDto(
                record.getId(),
                record.getOptimizationRefId(),
                record.getVariationId(),
                record.getVariationName(),
                record.getPromptUsed(),
                record.getImageUrl(),
                record.getAspectRatio(),
                record.getStyle(),
                record.getProvider(),
                record.isDemoMode(),
                record.getRevisedPrompt(),
                record.getCreatedAt()
        );
    }
}
