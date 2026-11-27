package com.promptforge.controller;

import com.promptforge.dto.PromptHistoryItemDto;
import com.promptforge.dto.PromptOptimizeRequest;
import com.promptforge.dto.PromptOptimizeResponse;
import com.promptforge.dto.PromptQualityScoreDto;
import com.promptforge.service.PromptHistoryService;
import com.promptforge.service.PromptOptimizationService;
import com.promptforge.service.PromptScoringService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/prompts")
public class PromptController {

    private final PromptOptimizationService optimizationService;
    private final PromptHistoryService historyService;
    private final PromptScoringService scoringService;

    public PromptController(
            PromptOptimizationService optimizationService,
            PromptHistoryService historyService,
            PromptScoringService scoringService
    ) {
        this.optimizationService = optimizationService;
        this.historyService = historyService;
        this.scoringService = scoringService;
    }

    @PostMapping("/optimize")
    public ResponseEntity<PromptOptimizeResponse> optimize(@Valid @RequestBody PromptOptimizeRequest request) {
        PromptOptimizeResponse response = optimizationService.optimize(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/score")
    public ResponseEntity<PromptQualityScoreDto> scorePrompt(@RequestBody Map<String, String> payload) {
        String prompt = payload.getOrDefault("prompt", "");
        return ResponseEntity.ok(scoringService.score(prompt));
    }

    @GetMapping("/history")
    public ResponseEntity<List<PromptHistoryItemDto>> getHistory() {
        return ResponseEntity.ok(historyService.listHistory());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PromptOptimizeResponse> getOptimization(@PathVariable String id) {
        return ResponseEntity.ok(historyService.getById(id));
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<Void> deleteOptimization(@PathVariable String id) {
        historyService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
