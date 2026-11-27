package com.promptforge.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "generated_images")
public class GeneratedImageRecord {

    @Id
    @Column(length = 64)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "optimization_id")
    private PromptOptimizationRecord optimization;

    @Column(name = "optimization_ref_id", length = 64)
    private String optimizationRefId;

    @Column(length = 64)
    private String variationId;

    @Column(length = 120)
    private String variationName;

    @Lob
    @Column(nullable = false)
    private String promptUsed;

    @Lob
    @Column(nullable = false)
    private String imageUrl;

    @Column(length = 16)
    private String aspectRatio;

    @Column(length = 80)
    private String style;

    @Column(length = 64)
    private String provider;

    private boolean demoMode;

    @Lob
    private String revisedPrompt;

    @Column(nullable = false)
    private Instant createdAt;

    public GeneratedImageRecord() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public PromptOptimizationRecord getOptimization() {
        return optimization;
    }

    public void setOptimization(PromptOptimizationRecord optimization) {
        this.optimization = optimization;
    }

    public String getOptimizationRefId() {
        return optimizationRefId;
    }

    public void setOptimizationRefId(String optimizationRefId) {
        this.optimizationRefId = optimizationRefId;
    }

    public String getVariationId() {
        return variationId;
    }

    public void setVariationId(String variationId) {
        this.variationId = variationId;
    }

    public String getVariationName() {
        return variationName;
    }

    public void setVariationName(String variationName) {
        this.variationName = variationName;
    }

    public String getPromptUsed() {
        return promptUsed;
    }

    public void setPromptUsed(String promptUsed) {
        this.promptUsed = promptUsed;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getAspectRatio() {
        return aspectRatio;
    }

    public void setAspectRatio(String aspectRatio) {
        this.aspectRatio = aspectRatio;
    }

    public String getStyle() {
        return style;
    }

    public void setStyle(String style) {
        this.style = style;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public boolean isDemoMode() {
        return demoMode;
    }

    public void setDemoMode(boolean demoMode) {
        this.demoMode = demoMode;
    }

    public String getRevisedPrompt() {
        return revisedPrompt;
    }

    public void setRevisedPrompt(String revisedPrompt) {
        this.revisedPrompt = revisedPrompt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
