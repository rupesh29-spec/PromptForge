package com.promptforge.controller;

import com.promptforge.client.AiClientRouter;
import com.promptforge.client.ImageGenerationClient;
import com.promptforge.client.LlmClient;
import com.promptforge.dto.HealthResponse;
import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Arrays;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final AiClientRouter aiClientRouter;
    private final Environment environment;

    public HealthController(AiClientRouter aiClientRouter, Environment environment) {
        this.aiClientRouter = aiClientRouter;
        this.environment = environment;
    }

    @GetMapping
    public ResponseEntity<HealthResponse> health() {
        LlmClient llmClient = aiClientRouter.resolveLlmClient();
        ImageGenerationClient imageClient = aiClientRouter.resolveImageClient();
        boolean mysqlActive = Arrays.asList(environment.getActiveProfiles()).contains("mysql");

        return ResponseEntity.ok(new HealthResponse(
                "UP",
                "PromptForge API",
                llmClient.providerName(),
                llmClient.isDemoMode(),
                imageClient.providerName(),
                imageClient.isDemoMode(),
                mysqlActive ? "MySQL" : "H2 Embedded",
                Instant.now()
        ));
    }
}
