package com.promptforge.service;

import com.promptforge.dto.PromptQualityScoreDto;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Transparent, deterministic heuristic evaluator for image-generation prompts.
 * Scores 5 dimensions (0-20 points each, 100 total):
 * 1. Subject Clarity
 * 2. Style Specificity
 * 3. Lighting Details
 * 4. Composition Details
 * 5. Mood and Atmosphere
 */
@Service
public class PromptScoringService {

    private static final Set<String> SUBJECT_DETAIL_CUES = Set.of(
            "texture", "detail", "fur", "expression", "posture", "armor", "eyes", "silhouette",
            "micro", "grain", "proportions", "wearing", "crafted", "ancient", "intricate", "surface",
            "tactile", "anatomical", "hero", "character", "reimagining", "material", "petals", "feathers"
    );

    private static final Set<String> STYLE_CUES = Set.of(
            "photorealistic", "cinematic", "anime", "digital art", "3d render", "watercolor",
            "minimalist", "fantasy art", "editorial", "fine art", "oil", "brushwork", "film",
            "imax", "octane", "unreal", "illustration", "photography", "color grading", "pigment",
            "aesthetic", "painterly", "naturalism", "studio", "render"
    );

    private static final Set<String> LIGHTING_CUES = Set.of(
            "light", "lighting", "rim", "backlight", "golden hour", "neon", "volumetric",
            "chiaroscuro", "key light", "shadow", "specular", "glow", "luminous", "sunlight",
            "ambient", "god rays", "subsurface", "highlights", "illumination", "bioluminescent",
            "softbox", "candlelight", "moonlight"
    );

    private static final Set<String> COMPOSITION_CUES = Set.of(
            "framing", "angle", "close-up", "wide shot", "low-angle", "eye-level", "depth of field",
            "bokeh", "lens", "85mm", "35mm", "50mm", "anamorphic", "rule-of-thirds", "golden-ratio",
            "aspect ratio", "foreground", "background", "perspective", "symmetry", "macro",
            "focal", "silhouette", "wide", "portrait", "panoramic"
    );

    private static final Set<String> MOOD_CUES = Set.of(
            "mood", "atmosphere", "atmospheric", "serene", "dramatic", "mystical", "ethereal",
            "suspenseful", "awe-inspiring", "tranquil", "melancholic", "intimate", "evocative",
            "epic", "whimsical", "noir", "enchanting", "dreamlike", "immersive", "haze", "mist",
            "tension", "contemplative", "poetic"
    );

    public PromptQualityScoreDto score(String prompt) {
        if (prompt == null || prompt.isBlank()) {
            return new PromptQualityScoreDto(0, "D", 0, 0, 0, 0, 0,
                    List.of("Provide a descriptive prompt with subject, style, lighting, composition, and mood."));
        }

        String lower = prompt.toLowerCase(Locale.ROOT);
        String[] words = lower.trim().split("\\s+");
        int wordCount = words.length;

        int subjectScore = scoreSubject(lower, wordCount);
        int styleScore = scoreCategory(lower, STYLE_CUES, 4);
        int lightingScore = scoreCategory(lower, LIGHTING_CUES, 4);
        int compositionScore = scoreCategory(lower, COMPOSITION_CUES, 4);
        int moodScore = scoreCategory(lower, MOOD_CUES, 4);

        // Richness bonus for well-structured multi-clause prompts
        int clauseCount = prompt.split("[,;.]").length;
        if (clauseCount >= 5 && wordCount >= 35) {
            subjectScore = Math.min(20, subjectScore + 2);
            styleScore = Math.min(20, styleScore + 1);
            moodScore = Math.min(20, moodScore + 1);
        }

        int overall = Math.min(100, subjectScore + styleScore + lightingScore + compositionScore + moodScore);
        String grade = computeGrade(overall);
        List<String> suggestions = buildSuggestions(subjectScore, styleScore, lightingScore, compositionScore, moodScore, wordCount);

        return new PromptQualityScoreDto(
                overall,
                grade,
                subjectScore,
                styleScore,
                lightingScore,
                compositionScore,
                moodScore,
                suggestions
        );
    }

    private int scoreSubject(String lower, int wordCount) {
        int base = wordCount >= 3 ? 6 : 3;
        if (wordCount >= 8) base += 3;
        if (wordCount >= 20) base += 3;
        int cueMatches = countMatches(lower, SUBJECT_DETAIL_CUES);
        return Math.min(20, base + Math.min(8, cueMatches * 3));
    }

    private int scoreCategory(String lower, Set<String> cues, int pointsPerMatch) {
        int matches = countMatches(lower, cues);
        if (matches == 0) {
            return 2; // baseline minimal credit
        }
        return Math.min(20, 4 + matches * pointsPerMatch);
    }

    private int countMatches(String lower, Set<String> cues) {
        int count = 0;
        for (String cue : cues) {
            if (lower.contains(cue)) {
                count++;
            }
        }
        return count;
    }

    private String computeGrade(int overall) {
        if (overall >= 90) return "S";
        if (overall >= 80) return "A";
        if (overall >= 65) return "B";
        if (overall >= 45) return "C";
        return "D";
    }

    private List<String> buildSuggestions(
            int subject, int style, int lighting, int composition, int mood, int wordCount
    ) {
        List<String> suggestions = new ArrayList<>();
        if (wordCount < 12) {
            suggestions.add("Expand your prompt beyond a short phrase so the model has clear visual anchors.");
        }
        if (subject < 14) {
            suggestions.add("Add specific subject details such as pose, materials, textures, or focal features.");
        }
        if (style < 14) {
            suggestions.add("Specify an artistic medium, rendering style, or color palette (e.g., 35mm editorial, oil impasto).");
        }
        if (lighting < 14) {
            suggestions.add("Define light direction, quality, and contrast (e.g., volumetric rim light, soft golden hour).");
        }
        if (composition < 14) {
            suggestions.add("Include camera angle, focal length, or framing rules (e.g., low-angle wide shot, 85mm shallow DOF).");
        }
        if (mood < 14) {
            suggestions.add("Clarify emotional tone and atmospheric elements like mist, haze, or color temperature.");
        }
        if (suggestions.isEmpty()) {
            suggestions.add("Prompt is well-balanced across all five visual engineering dimensions.");
        }
        return suggestions;
    }
}
