package com.promptforge.service;

import com.promptforge.dto.PromptAnatomyDto;
import com.promptforge.dto.PromptComparisonDto;
import com.promptforge.dto.PromptComparisonDto.DiffSegment;
import com.promptforge.dto.PromptComparisonDto.InfluenceExplanation;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PromptComparisonService {

    public PromptComparisonDto compare(String originalPrompt, String optimizedPrompt, PromptAnatomyDto anatomy) {
        String safeOriginal = originalPrompt == null ? "" : originalPrompt.trim();
        String safeOptimized = optimizedPrompt == null ? "" : optimizedPrompt.trim();

        List<String> subjectDetails = splitClean(anatomy != null ? anatomy.subject() : "");
        List<String> envDetails = splitClean(anatomy != null ? anatomy.environment() : "");
        List<String> styleEnhancements = splitClean(anatomy != null ? anatomy.artisticStyle() : "");
        List<String> lightingEnhancements = splitClean(anatomy != null ? anatomy.lighting() : "");
        List<String> compositionImprovements = splitClean(anatomy != null ? anatomy.composition() : "");
        List<String> moodEnhancements = splitClean(anatomy != null ? anatomy.mood() : "");

        if (anatomy != null && hasText(anatomy.detailsAndTextures())) {
            subjectDetails = new ArrayList<>(subjectDetails);
            subjectDetails.addAll(splitClean(anatomy.detailsAndTextures()));
        }

        List<InfluenceExplanation> explanations = buildExplanations(anatomy);
        List<DiffSegment> diffSegments = buildDiffSegments(safeOriginal, safeOptimized);

        return new PromptComparisonDto(
                safeOriginal,
                safeOptimized,
                subjectDetails,
                envDetails,
                styleEnhancements,
                lightingEnhancements,
                compositionImprovements,
                moodEnhancements,
                explanations,
                diffSegments
        );
    }

    private List<InfluenceExplanation> buildExplanations(PromptAnatomyDto anatomy) {
        List<InfluenceExplanation> list = new ArrayList<>();
        if (anatomy == null) {
            return list;
        }
        if (hasText(anatomy.subject())) {
            list.add(new InfluenceExplanation(
                    "Subject & Textures",
                    anatomy.subject(),
                    "Anchors anatomical structure, pose, and tactile surface fidelity so the subject doesn't look generic."
            ));
        }
        if (hasText(anatomy.environment())) {
            list.add(new InfluenceExplanation(
                    "Environment & Depth",
                    anatomy.environment(),
                    "Gives the generator spatial context and background layers instead of leaving the backdrop flat or ambiguous."
            ));
        }
        if (hasText(anatomy.artisticStyle())) {
            list.add(new InfluenceExplanation(
                    "Artistic Style",
                    anatomy.artisticStyle(),
                    "Steers the model's brushwork, rendering pipeline, and color palette toward a cohesive visual language."
            ));
        }
        if (hasText(anatomy.lighting())) {
            list.add(new InfluenceExplanation(
                    "Lighting & Contrast",
                    anatomy.lighting(),
                    "Defines shadow falloff, highlights, and separation between foreground subject and background."
            ));
        }
        if (hasText(anatomy.composition())) {
            list.add(new InfluenceExplanation(
                    "Composition & Camera",
                    anatomy.composition(),
                    "Controls camera perspective, focal length, depth of field, and where the viewer's eye lands first."
            ));
        }
        if (hasText(anatomy.mood())) {
            list.add(new InfluenceExplanation(
                    "Mood & Atmosphere",
                    anatomy.mood(),
                    "Aligns color temperature and environmental haze to evoke a clear emotional response."
            ));
        }
        return list;
    }

    private List<DiffSegment> buildDiffSegments(String original, String optimized) {
        Set<String> originalTokens = Arrays.stream(original.toLowerCase(Locale.ROOT).split("[^a-z0-9]+"))
                .filter(s -> s.length() > 2)
                .collect(Collectors.toCollection(LinkedHashSet::new));

        String[] phrases = optimized.split("\\s*,\\s*");
        List<DiffSegment> segments = new ArrayList<>();
        for (int i = 0; i < phrases.length; i++) {
            String phrase = phrases[i].trim();
            if (phrase.isEmpty()) continue;

            String suffix = (i < phrases.length - 1) ? ", " : "";
            String lowerPhrase = phrase.toLowerCase(Locale.ROOT);
            boolean sharesCoreIdea = originalTokens.stream().anyMatch(lowerPhrase::contains);
            segments.add(new DiffSegment(
                    phrase + suffix,
                    sharesCoreIdea ? "unchanged" : "added"
            ));
        }
        return segments;
    }

    private List<String> splitClean(String text) {
        if (!hasText(text)) {
            return List.of();
        }
        return Arrays.stream(text.split("\\s*[,;]\\s*"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .limit(4)
                .toList();
    }

    private boolean hasText(String s) {
        return s != null && !s.isBlank();
    }
}
