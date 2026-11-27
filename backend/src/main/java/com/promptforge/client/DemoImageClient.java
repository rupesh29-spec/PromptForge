package com.promptforge.client;

import com.promptforge.dto.ImageGenerateRequest;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Locale;
import java.util.Random;

/**
 * Deterministic procedural SVG preview generator used ONLY when real image API credentials
 * are not configured. Produces a bespoke, prompt-reactive visual composition and explicitly
 * marks demoMode=true so the UI displays a clear Demo Mode indicator.
 */
@Component
public class DemoImageClient implements ImageGenerationClient {

    @Override
    public String providerName() {
        return "demo-procedural-renderer";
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
    public ImageResult generate(ImageGenerateRequest request) {
        String aspect = request.resolvedAspectRatio();
        int width = switch (aspect) {
            case "16:9" -> 960;
            case "9:16" -> 540;
            case "4:3" -> 800;
            default -> 720;
        };
        int height = switch (aspect) {
            case "16:9" -> 540;
            case "9:16" -> 960;
            case "4:3" -> 600;
            default -> 720;
        };

        String style = request.style() == null ? "Cinematic" : request.style();
        String variation = request.variationName() == null ? "Optimized Preview" : request.variationName();
        String prompt = request.prompt();

        // Seed deterministically from prompt + variation, plus slight entropy on regenerate via nanoTime
        long seed = (prompt + "|" + variation + "|" + System.nanoTime()).hashCode();
        Random rng = new Random(seed);

        Palette palette = pickPalette(prompt, style, variation);
        String motif = buildMotifLayer(prompt, variation, width, height, palette, rng);

        String snippet = escapeXml(truncate(prompt, 92));
        String styleTag = escapeXml(style.toUpperCase(Locale.ROOT) + " • " + aspect);
        String variationLabel = escapeXml(variation.toUpperCase(Locale.ROOT));

        String svg = """
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">
                  <defs>
                    <linearGradient id="bgGrad" x1="0%%" y1="0%%" x2="100%%" y2="100%%">
                      <stop offset="0%%" stop-color="%s"/>
                      <stop offset="55%%" stop-color="%s"/>
                      <stop offset="100%%" stop-color="%s"/>
                    </linearGradient>
                    <radialGradient id="glowGrad" cx="%d%%" cy="%d%%" r="60%%">
                      <stop offset="0%%" stop-color="%s" stop-opacity="0.72"/>
                      <stop offset="55%%" stop-color="%s" stop-opacity="0.22"/>
                      <stop offset="100%%" stop-color="%s" stop-opacity="0"/>
                    </radialGradient>
                    <filter id="softBlur">
                      <feGaussianBlur stdDeviation="24"/>
                    </filter>
                  </defs>
                  <rect width="%d" height="%d" fill="url(#bgGrad)"/>
                  <rect width="%d" height="%d" fill="url(#glowGrad)"/>
                  %s
                  <rect x="0" y="%d" width="%d" height="96" fill="rgba(7,10,18,0.72)"/>
                  <rect x="20" y="20" width="166" height="28" rx="6" fill="rgba(15,23,42,0.82)" stroke="%s" stroke-width="1"/>
                  <text x="32" y="39" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="600" fill="%s">DEMO MODE PREVIEW</text>
                  <text x="24" y="%d" font-family="Inter,system-ui,sans-serif" font-size="12" font-weight="700" letter-spacing="1.2" fill="%s">%s  ·  %s</text>
                  <text x="24" y="%d" font-family="Inter,system-ui,sans-serif" font-size="13" fill="#E2E8F0">%s</text>
                </svg>
                """.formatted(
                width, height, width, height,
                palette.bgStart, palette.bgMid, palette.bgEnd,
                30 + rng.nextInt(40), 25 + rng.nextInt(35),
                palette.accent, palette.secondary, palette.bgEnd,
                width, height,
                width, height,
                motif,
                height - 96, width,
                palette.accent, palette.accent,
                height - 58, palette.accent, variationLabel, styleTag,
                height - 30, snippet
        );

        String encoded = Base64.getEncoder().encodeToString(svg.getBytes(StandardCharsets.UTF_8));
        return new ImageResult(
                "data:image/svg+xml;base64," + encoded,
                providerName(),
                true,
                null
        );
    }

    private String buildMotifLayer(String prompt, String variation, int w, int h, Palette p, Random rng) {
        String lower = (prompt + " " + variation).toLowerCase(Locale.ROOT);
        StringBuilder sb = new StringBuilder();

        // Atmospheric orbs / light flares
        for (int i = 0; i < 6; i++) {
            int cx = rng.nextInt(w);
            int cy = rng.nextInt((int) (h * 0.8));
            int r = 50 + rng.nextInt(140);
            String color = (i % 2 == 0) ? p.accent : p.secondary;
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"%d\" fill=\"%s\" opacity=\"0.16\" filter=\"url(#softBlur)\"/>",
                    cx, cy, r, color
            ));
        }

        // Cosmic / starfield cues
        if (lower.contains("space") || lower.contains("star") || lower.contains("nebula") || lower.contains("cosmos")) {
            for (int i = 0; i < 65; i++) {
                int sx = rng.nextInt(w);
                int sy = rng.nextInt((int) (h * 0.84));
                double sr = 0.8 + rng.nextDouble() * 2.2;
                double op = 0.35 + rng.nextDouble() * 0.65;
                sb.append(String.format(Locale.US,
                        "<circle cx=\"%d\" cy=\"%d\" r=\"%.1f\" fill=\"#F8FAFC\" opacity=\"%.2f\"/>",
                        sx, sy, sr, op
                ));
            }
        }

        // Variation-specific geometric centerpiece
        int cx = w / 2;
        int cy = (int) (h * 0.44);
        int baseRadius = Math.min(w, h) / 4;

        if (lower.contains("cinematic")) {
            // Anamorphic horizon + volumetric light rays + focal ring
            sb.append(String.format(
                    "<polygon points=\"%d,%d %d,%d %d,%d\" fill=\"%s\" opacity=\"0.14\"/>",
                    cx, 0, cx - baseRadius * 2, h, cx + baseRadius * 2, h, p.accent
            ));
            sb.append(String.format(
                    "<line x1=\"0\" y1=\"%d\" x2=\"%d\" y2=\"%d\" stroke=\"%s\" stroke-width=\"2\" opacity=\"0.45\"/>",
                    cy, w, cy, p.accent
            ));
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"%d\" fill=\"none\" stroke=\"%s\" stroke-width=\"2.5\" opacity=\"0.8\"/>",
                    cx, cy, baseRadius, p.secondary
            ));
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"%d\" fill=\"%s\" opacity=\"0.28\"/>",
                    cx, cy, (int) (baseRadius * 0.65), p.accent
            ));
        } else if (lower.contains("artistic")) {
            // Layered expressive arcs and painterly geometric planes
            for (int i = 0; i < 5; i++) {
                int rx = baseRadius + i * 24;
                int ry = (int) (baseRadius * 0.65) + i * 16;
                int rot = -25 + i * 18 + rng.nextInt(14);
                String col = (i % 2 == 0) ? p.accent : p.secondary;
                sb.append(String.format(
                        "<ellipse cx=\"%d\" cy=\"%d\" rx=\"%d\" ry=\"%d\" transform=\"rotate(%d %d %d)\" fill=\"none\" stroke=\"%s\" stroke-width=\"2.2\" opacity=\"0.55\"/>",
                        cx, cy, rx, ry, rot, cx, cy, col
                ));
            }
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"%d\" fill=\"%s\" opacity=\"0.35\"/>",
                    cx, cy, (int) (baseRadius * 0.55), p.secondary
            ));
        } else {
            // Realistic: optical aperture reticle & structured depth layers
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"%d\" fill=\"%s\" opacity=\"0.22\" stroke=\"%s\" stroke-width=\"2\"/>",
                    cx, cy, baseRadius, p.secondary, p.accent
            ));
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"%d\" fill=\"none\" stroke=\"#E2E8F0\" stroke-width=\"1.2\" stroke-dasharray=\"8 6\" opacity=\"0.55\"/>",
                    cx, cy, (int) (baseRadius * 1.32)
            ));
            // Subtle rule-of-thirds guides
            sb.append(String.format(
                    "<line x1=\"%d\" y1=\"0\" x2=\"%d\" y2=\"%d\" stroke=\"#F8FAFC\" stroke-width=\"0.8\" opacity=\"0.14\"/>",
                    w / 3, w / 3, h
            ));
            sb.append(String.format(
                    "<line x1=\"%d\" y1=\"0\" x2=\"%d\" y2=\"%d\" stroke=\"#F8FAFC\" stroke-width=\"0.8\" opacity=\"0.14\"/>",
                    (w * 2) / 3, (w * 2) / 3, h
            ));
        }

        // Stylized cat silhouette cue if user prompt involves a cat (or general focal emblem)
        if (lower.contains("cat") || lower.contains("feline") || lower.contains("kitten")) {
            int headR = (int) (baseRadius * 0.34);
            int hy = cy + 8;
            sb.append(String.format(
                    "<polygon points=\"%d,%d %d,%d %d,%d\" fill=\"#0F172A\" stroke=\"%s\" stroke-width=\"2\"/>",
                    cx - headR, hy - headR / 2, cx - headR - 8, hy - headR - 20, cx - headR / 3, hy - headR + 2, p.accent
            ));
            sb.append(String.format(
                    "<polygon points=\"%d,%d %d,%d %d,%d\" fill=\"#0F172A\" stroke=\"%s\" stroke-width=\"2\"/>",
                    cx + headR, hy - headR / 2, cx + headR + 8, hy - headR - 20, cx + headR / 3, hy - headR + 2, p.accent
            ));
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"%d\" fill=\"#0F172A\" stroke=\"%s\" stroke-width=\"2.2\"/>",
                    cx, hy, headR, p.accent
            ));
            sb.append(String.format(
                    "<circle cx=\"%d\" cy=\"%d\" r=\"4\" fill=\"%s\"/><circle cx=\"%d\" cy=\"%d\" r=\"4\" fill=\"%s\"/>",
                    cx - headR / 3, hy - 3, p.secondary, cx + headR / 3, hy - 3, p.secondary
            ));
        }

        return sb.toString();
    }

    private Palette pickPalette(String prompt, String style, String variation) {
        String lower = (prompt + " " + style + " " + variation).toLowerCase(Locale.ROOT);
        if (lower.contains("watercolor") || lower.contains("pastel")) {
            return new Palette("#1E293B", "#334155", "#0F172A", "#F472B6", "#38BDF8");
        }
        if (lower.contains("anime") || lower.contains("neon") || lower.contains("cyber")) {
            return new Palette("#090D16", "#1E1B4B", "#0F172A", "#22D3EE", "#E879F9");
        }
        if (lower.contains("cinematic") || lower.contains("amber")) {
            return new Palette("#0B1120", "#172554", "#090D16", "#F59E0B", "#38BDF8");
        }
        if (lower.contains("fantasy") || lower.contains("magic")) {
            return new Palette("#130F26", "#2E1065", "#090D16", "#A78BFA", "#34D399");
        }
        if (lower.contains("minimal")) {
            return new Palette("#18181B", "#27272A", "#09090B", "#E4E4E7", "#A1A1AA");
        }
        return new Palette("#0F172A", "#1E293B", "#020617", "#60A5FA", "#C084FC");
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max - 1) + "…";
    }

    private String escapeXml(String s) {
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }

    private record Palette(String bgStart, String bgMid, String bgEnd, String accent, String secondary) {}
}
