package com.promptforge.client;

import com.promptforge.dto.PromptAnatomyDto;
import com.promptforge.dto.PromptOptimizeRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;

@Component
public class DemoLlmClient implements LlmClient {

    @Override
    public String providerName() {
        return "demo-prompt-engine";
    }

    @Override
    public boolean isDemoMode() {
        return true;
    }

    @Override
    public boolean isAvailable() {
        return true;
    }

    @Override
    public List<GeneratedVariation> generateVariations(PromptOptimizeRequest request) {
        String idea = request.idea().trim();
        String style = request.style().trim();
        String aspect = request.resolvedAspectRatio();

        String mood = hasText(request.mood()) ? request.mood().trim() : inferDefaultMood(idea, style);
        String lighting = hasText(request.lighting()) ? request.lighting().trim() : null;

        return List.of(
                buildRealisticVariation(idea, style, mood, lighting, aspect),
                buildArtisticVariation(idea, style, mood, lighting, aspect),
                buildCinematicVariation(idea, style, mood, lighting, aspect)
        );
    }

    private GeneratedVariation buildRealisticVariation(
            String idea, String style, String mood, String userLighting, String aspect
    ) {
        String subject = String.format(
                "%s rendered with authentic anatomical proportions, expressive micro-details, and tactile physical presence",
                capitalizeFirst(idea)
        );
        String environment = String.format(
                "set within a believable, richly layered physical environment featuring natural depth cues and subtle atmospheric haze matching '%s'",
                idea
        );
        String artisticStyle = String.format(
                "%s aesthetic grounded in true-to-life naturalism, natural color science, and fine-art editorial photography fidelity",
                style
        );
        String lighting = userLighting != null
                ? String.format("%s casting crisp specular highlights, soft bounce fill, and physically accurate shadow falloff", userLighting)
                : "directional soft key light paired with cool ambient bounce light and natural subsurface scattering";
        String composition = String.format(
                "medium-close eye-level framing in %s aspect ratio, shot on an 85mm f/2.0 prime lens with shallow depth of field and rule-of-thirds balance",
                aspect
        );
        String moodText = String.format("%s, intimate, and grounded in tangible realism", mood.toLowerCase(Locale.ROOT));
        String textures = "ultra-fine surface grain, authentic material micro-textures, crisp focus plane, and subtle natural lens bokeh";

        String prompt = String.join(", ", List.of(
                subject, environment, artisticStyle, lighting, composition, moodText, textures
        ));

        return new GeneratedVariation(
                "REALISTIC",
                "Realistic Interpretation",
                prompt,
                "Physically grounded realism emphasizing natural materials, optical lens physics, and believable lighting.",
                new PromptAnatomyDto(subject, environment, artisticStyle, lighting, composition, moodText, textures),
                List.of(
                        "Added optical lens & aperture cues (85mm f/2.0) for realistic depth separation",
                        "Specified physical material micro-textures and subsurface light scattering",
                        "Grounded the scene with physically plausible key and bounce lighting",
                        "Preserved " + style + " styling while anchoring proportions in real-world physics"
                ),
                "This variation transforms the brief idea into an optically believable scene by specifying focal length, material texture, and directional light physics—eliminating generic, flat AI outputs."
        );
    }

    private GeneratedVariation buildArtisticVariation(
            String idea, String style, String mood, String userLighting, String aspect
    ) {
        String subject = String.format(
                "stylized, expressive reimagining of %s with bold silhouette rhythm, lyrical form, and handcrafted visual character",
                idea
        );
        String environment = String.format(
                "surrounded by a curated, dreamlike backdrop of swirling tonal planes, layered botanical or celestial motifs, and painterly negative space echoing '%s'",
                idea
        );
        String artisticStyle = String.format(
                "%s blended with gallery-grade fine art direction, expressive brushwork, curated complementary color harmony, and tactile pigment depth",
                style
        );
        String lighting = userLighting != null
                ? String.format("luminous %s translated into glowing chromatic highlights and rich jewel-toned shadow gradients", userLighting)
                : "iridescent rim illumination with warm gilded highlights and deep indigo-violet ambient shadows";
        String composition = String.format(
                "balanced golden-ratio composition tailored for %s framing, sweeping diagonal visual flow, and layered foreground-to-background depth",
                aspect
        );
        String moodText = String.format("%s, evocative, and poetically expressive", mood.toLowerCase(Locale.ROOT));
        String textures = "visible painterly strokes, rich canvas grain, delicate gold-leaf accents, and nuanced pigment bleeding";

        String prompt = String.join(", ", List.of(
                subject, environment, artisticStyle, lighting, composition, moodText, textures
        ));

        return new GeneratedVariation(
                "ARTISTIC",
                "Artistic Interpretation",
                prompt,
                "Expressive fine-art interpretation prioritizing color harmony, silhouette rhythm, and handcrafted texture.",
                new PromptAnatomyDto(subject, environment, artisticStyle, lighting, composition, moodText, textures),
                List.of(
                        "Introduced golden-ratio composition and sweeping diagonal visual flow",
                        "Replaced plain color words with curated complementary palette and jewel-toned shadows",
                        "Added tactile medium cues (pigment depth, brushwork, canvas grain)",
                        "Elevated the emotional resonance of '" + style + "' with poetic silhouette styling"
                ),
                "Rather than aiming for literal photography, this interpretation leans into deliberate color theory, rhythmic composition, and tangible medium texture so the image feels like an intentional gallery artwork."
        );
    }

    private GeneratedVariation buildCinematicVariation(
            String idea, String style, String mood, String userLighting, String aspect
    ) {
        String subject = String.format(
                "dramatic hero framing of %s captured mid-moment with palpable narrative tension and commanding visual presence",
                idea
        );
        String environment = String.format(
                "immersed in an expansive, atmospheric world filled with volumetric mist, distant architectural or cosmic scale, and environmental storytelling around '%s'",
                idea
        );
        String artisticStyle = String.format(
                "anamorphic cinema still infused with %s visual language, theatrical color grading, teal-and-amber tonal contrast, and IMAX production design",
                style
        );
        String lighting = userLighting != null
                ? String.format("dramatic %s slicing through volumetric haze with crisp rim separation and atmospheric light shafts", userLighting)
                : "high-contrast chiaroscuro rim lighting, volumetric god rays, and glowing atmospheric backlight";
        String composition = String.format(
                "dynamic low-angle wide shot in %s aspect ratio, anamorphic 35mm lens flare, layered foreground silhouettes, and epic environmental scale",
                aspect
        );
        String moodText = String.format("%s, suspenseful, and deeply immersive like a feature-film keyframe", mood.toLowerCase(Locale.ROOT));
        String textures = "fine 35mm film grain, airborne dust particles catching light, subtle chromatic aberration, and crisp high-dynamic-range detail";

        String prompt = String.join(", ", List.of(
                subject, environment, artisticStyle, lighting, composition, moodText, textures
        ));

        return new GeneratedVariation(
                "CINEMATIC",
                "Cinematic Interpretation",
                prompt,
                "Story-driven film-still interpretation with dramatic camera angle, volumetric atmosphere, and theatrical grading.",
                new PromptAnatomyDto(subject, environment, artisticStyle, lighting, composition, moodText, textures),
                List.of(
                        "Applied low-angle anamorphic 35mm framing for dramatic scale and narrative tension",
                        "Added volumetric light shafts and rim separation to carve the subject from the background",
                        "Embedded cinematic color grading and foreground-background layering",
                        "Added subtle 35mm film grain and suspended particulate atmosphere"
                ),
                "By framing the idea as an active film keyframe with low-angle blocking, volumetric lighting, and atmospheric depth layers, the model produces a far more dramatic and cohesive scene."
        );
    }

    private String inferDefaultMood(String idea, String style) {
        String combined = (idea + " " + style).toLowerCase(Locale.ROOT);
        if (combined.contains("space") || combined.contains("cosmic") || combined.contains("galaxy")) {
            return "Awe-inspiring and serene";
        }
        if (combined.contains("cyber") || combined.contains("neon") || combined.contains("rain")) {
            return "Moody and electric";
        }
        if (combined.contains("watercolor") || combined.contains("minimal")) {
            return "Tranquil and contemplative";
        }
        if (combined.contains("fantasy") || combined.contains("dragon") || combined.contains("magic")) {
            return "Enchanting and mythic";
        }
        return "Captivating and atmospheric";
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String capitalizeFirst(String text) {
        if (text.isEmpty()) {
            return text;
        }
        return Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }
}
