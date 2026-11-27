package com.promptforge.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "prompt_optimizations")
public class PromptOptimizationRecord {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 1200)
    private String originalPrompt;

    @Column(nullable = false, length = 80)
    private String style;

    @Column(length = 120)
    private String mood;

    @Column(length = 120)
    private String lighting;

    @Column(nullable = false, length = 16)
    private String aspectRatio;

    private int originalOverallScore;

    @Lob
    @Column(nullable = false)
    private String originalScoreJson;

    @Lob
    @Column(nullable = false)
    private String variationsJson;

    private boolean demoMode;

    @Column(length = 64)
    private String llmProvider;

    @Column(nullable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "optimization", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("createdAt DESC")
    private List<GeneratedImageRecord> images = new ArrayList<>();

    public PromptOptimizationRecord() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getOriginalPrompt() {
        return originalPrompt;
    }

    public void setOriginalPrompt(String originalPrompt) {
        this.originalPrompt = originalPrompt;
    }

    public String getStyle() {
        return style;
    }

    public void setStyle(String style) {
        this.style = style;
    }

    public String getMood() {
        return mood;
    }

    public void setMood(String mood) {
        this.mood = mood;
    }

    public String getLighting() {
        return lighting;
    }

    public void setLighting(String lighting) {
        this.lighting = lighting;
    }

    public String getAspectRatio() {
        return aspectRatio;
    }

    public void setAspectRatio(String aspectRatio) {
        this.aspectRatio = aspectRatio;
    }

    public int getOriginalOverallScore() {
        return originalOverallScore;
    }

    public void setOriginalOverallScore(int originalOverallScore) {
        this.originalOverallScore = originalOverallScore;
    }

    public String getOriginalScoreJson() {
        return originalScoreJson;
    }

    public void setOriginalScoreJson(String originalScoreJson) {
        this.originalScoreJson = originalScoreJson;
    }

    public String getVariationsJson() {
        return variationsJson;
    }

    public void setVariationsJson(String variationsJson) {
        this.variationsJson = variationsJson;
    }

    public boolean isDemoMode() {
        return demoMode;
    }

    public void setDemoMode(boolean demoMode) {
        this.demoMode = demoMode;
    }

    public String getLlmProvider() {
        return llmProvider;
    }

    public void setLlmProvider(String llmProvider) {
        this.llmProvider = llmProvider;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public List<GeneratedImageRecord> getImages() {
        return images;
    }

    public void setImages(List<GeneratedImageRecord> images) {
        this.images = images;
    }
}
