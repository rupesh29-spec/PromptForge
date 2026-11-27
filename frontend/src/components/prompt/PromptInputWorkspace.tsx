import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Wand2, SlidersHorizontal, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { usePromptWorkspace } from "@/hooks/usePromptWorkspace";
import type { AspectRatio, VisualStyle } from "@/types/prompt";
import { cn } from "@/utils/cn";

export const VISUAL_STYLES: VisualStyle[] = [
  "Photorealistic",
  "Cinematic",
  "Anime",
  "Digital Art",
  "3D Render",
  "Watercolor",
  "Minimalist",
  "Fantasy Art",
];

const MOOD_PRESETS = [
  "",
  "Awe-inspiring",
  "Serene & Tranquil",
  "Dramatic & Tense",
  "Moody & Noir",
  "Whimsical & Dreamy",
  "Epic & Mythic",
];

const LIGHTING_PRESETS = [
  "",
  "Golden Hour Sunlight",
  "Volumetric Rim Lighting",
  "Neon Cyberpunk Glow",
  "Soft Diffused Studio",
  "Chiaroscuro High-Contrast",
  "Bioluminescent Ambient",
];

const ASPECT_RATIOS: Array<{ value: AspectRatio; label: string; hint: string }> = [
  { value: "1:1", label: "1:1", hint: "Square" },
  { value: "16:9", label: "16:9", hint: "Widescreen" },
  { value: "9:16", label: "9:16", hint: "Portrait" },
  { value: "4:3", label: "4:3", hint: "Classic" },
];

const EXAMPLE_IDEAS = [
  "A cat in space",
  "Ancient library floating inside storm clouds",
  "Cyberpunk ramen stall in pouring neon rain",
  "Origami fox resting beside a quiet bamboo stream",
];

export function PromptInputWorkspace() {
  const navigate = useNavigate();
  const { optimizeIdea, isOptimizing } = usePromptWorkspace();

  const [idea, setIdea] = useState("A cat in space");
  const [style, setStyle] = useState<VisualStyle>("Cinematic");
  const [mood, setMood] = useState("");
  const [lighting, setLighting] = useState("");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = idea.trim();
    if (trimmed.length < 3) {
      setError("Please enter at least 3 characters describing your image idea.");
      return;
    }
    setError(null);

    const result = await optimizeIdea({
      idea: trimmed,
      style,
      mood: mood || undefined,
      lighting: lighting || undefined,
      aspectRatio,
    });

    if (result) {
      navigate("/results");
    }
  };

  return (
    <Card className="border-border/90 shadow-md">
      <CardContent className="p-5 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="prompt-idea" className="text-sm font-medium flex items-center gap-2">
                <Wand2 className="h-4 w-4 text-primary" />
                Describe your image idea
              </label>
              <span className="font-mono text-xs text-muted-foreground">
                {idea.length}/1000
              </span>
            </div>

            <Textarea
              id="prompt-idea"
              value={idea}
              onChange={(e) => {
                setIdea(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., A cat in space, or an ancient clockwork observatory hidden in misty mountains..."
              className="min-h-[120px] resize-y text-base leading-relaxed"
              maxLength={1000}
            />

            {error && <p className="text-xs text-destructive">{error}</p>}

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-muted-foreground mr-1">Try an idea:</span>
              {EXAMPLE_IDEAS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setIdea(sample);
                    setError(null);
                  }}
                  className="rounded-md border border-border bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-secondary hover:text-foreground"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label htmlFor="style-select" className="text-xs font-medium text-muted-foreground">
                Visual Style *
              </label>
              <Select
                id="style-select"
                value={style}
                onChange={(e) => setStyle(e.target.value as VisualStyle)}
              >
                {VISUAL_STYLES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mood-select" className="text-xs font-medium text-muted-foreground">
                Mood (Optional)
              </label>
              <Select
                id="mood-select"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
              >
                <option value="">Auto-detect mood</option>
                {MOOD_PRESETS.filter(Boolean).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="lighting-select" className="text-xs font-medium text-muted-foreground">
                Lighting (Optional)
              </label>
              <Select
                id="lighting-select"
                value={lighting}
                onChange={(e) => setLighting(e.target.value)}
              >
                <option value="">Auto-select lighting</option>
                {LIGHTING_PRESETS.filter(Boolean).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground block">
                Aspect Ratio
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.value}
                    type="button"
                    onClick={() => setAspectRatio(ratio.value)}
                    title={ratio.hint}
                    className={cn(
                      "flex h-9 items-center justify-center rounded-md border text-xs font-mono transition-all",
                      aspectRatio === ratio.value
                        ? "border-primary bg-primary/15 text-primary font-semibold"
                        : "border-input bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Generates 3 distinct interpretations:</span>
              <Badge variant="secondary">Realistic</Badge>
              <Badge variant="secondary">Artistic</Badge>
              <Badge variant="secondary">Cinematic</Badge>
            </div>

            <Button type="submit" size="lg" disabled={isOptimizing} className="w-full sm:w-auto">
              {isOptimizing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Engineering Prompts...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Optimize &amp; Score Prompts
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
