package com.promptforge.controller;

import com.promptforge.dto.GeneratedImageDto;
import com.promptforge.dto.ImageGenerateAllRequest;
import com.promptforge.dto.ImageGenerateRequest;
import com.promptforge.service.ImageGenerationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageGenerationService imageGenerationService;

    public ImageController(ImageGenerationService imageGenerationService) {
        this.imageGenerationService = imageGenerationService;
    }

    @PostMapping("/generate")
    public ResponseEntity<GeneratedImageDto> generateSingle(@Valid @RequestBody ImageGenerateRequest request) {
        GeneratedImageDto result = imageGenerationService.generateSingle(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @PostMapping("/generate-all")
    public ResponseEntity<List<GeneratedImageDto>> generateAll(@Valid @RequestBody ImageGenerateAllRequest request) {
        List<GeneratedImageDto> results = imageGenerationService.generateAll(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(results);
    }

    @GetMapping("/gallery")
    public ResponseEntity<List<GeneratedImageDto>> getGallery(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String style
    ) {
        return ResponseEntity.ok(imageGenerationService.getGallery(search, style));
    }
}
