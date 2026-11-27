import { useMemo, useState } from "react";
import {
  User,
  Palette,
  Sun,
  LayoutGrid,
  Sparkles,
  Trees,
  Camera,
  Layers,
  CheckSquare,
  Square,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { evaluatePromptQualityLocal } from "@/utils/promptScoringPreview";
import { cn } from "@/utils/cn";

interface GuideLayer {
  id: string;
  title: string;
  icon: typeof User;
  snippet: string;
  explanation: string;
  beforeEffect: string;
  afterEffect: string;
}

const GUIDE_LAYERS: GuideLayer[] = [
  {
    id: "subject",
    title: "Subject",
    icon: User,
    snippet: "a curious ginger tabby cat wearing a retro brass-ringed EVA spacesuit with glowing visor reflections",
    explanation:
      "Defines exactly who or what is in frame, including breed, attire, pose, and distinguishing features.",
    beforeEffect: "Generic, ambiguous silhouette with unpredictable proportions.",
    afterEffect: "Sharp character identity, expressive eyes, and believable suit hardware.",
  },
  {
    id: "environment",
    title: "Environment",
    icon: Trees,
    snippet: "floating outside an orbital observatory above a glowing violet-and-cyan spiral nebula",
    explanation:
      "Anchors spatial context and background scale so the model doesn't default to a flat void.",
    beforeEffect: "Empty or muddled starry background lacking scale.",
    afterEffect: "Deep cosmic parallax with a recognizable foreground station and colorful nebula.",
  },
  {
    id: "style",
    title: "Style",
    icon: Palette,
    snippet: "cinematic digital art with rich painterly realism and high-dynamic-range color grading",
    explanation:
      "Locks in the visual medium (photorealistic, watercolor, anime, 3D render) and color science.",
    beforeEffect: "Inconsistent rendering somewhere between cartoon and stock photo.",
    afterEffect: "Cohesive visual language across every pixel and surface.",
  },
  {
    id: "lighting",
    title: "Lighting",
    icon: Sun,
    snippet: "warm golden rim lighting from a distant star paired with cool cyan nebula bounce illumination",
    explanation:
      "Separates the subject from the background and establishes three-dimensional volume and contrast.",
    beforeEffect: "Flat, evenly lit subject that feels pasted onto the background.",
    afterEffect: "Sculpted edge highlights and dramatic light wrap across the helmet visor.",
  },
  {
    id: "composition",
    title: "Composition",
    icon: LayoutGrid,
    snippet: "rule-of-thirds hero framing with foreground floating glass shards creating depth layers",
    explanation:
      "Guides where the subject sits in frame and establishes foreground, midground, and background depth.",
    beforeEffect: "Dead-center passport framing with zero spatial storytelling.",
    afterEffect: "Balanced editorial framing that naturally draws the viewer's eye.",
  },
  {
    id: "camera",
    title: "Camera Angle",
    icon: Camera,
    snippet: "low-angle 35mm anamorphic wide shot with shallow f/2.0 depth of field and subtle lens flare",
    explanation:
      "Controls perspective, focal distortion, and background bokeh.",
    beforeEffect: "Neutral eye-level snapshot feel.",
    afterEffect: "Heroic, grand cinematic scale with creamy background falloff.",
  },
  {
    id: "mood",
    title: "Mood",
    icon: Sparkles,
    snippet: "awe-inspiring, serene, and quietly adventurous atmosphere",
    explanation:
      "Steers emotional tone, color temperature, and atmospheric density.",
    beforeEffect: "Emotionally neutral image.",
    afterEffect: "Evocative storytelling mood that resonates instantly.",
  },
  {
    id: "textures",
    title: "Textures & Details",
    icon: Layers,
    snippet: "ultra-fine cat fur strands visible through clear glass, brushed titanium scuffs, and subtle 35mm film grain",
    explanation:
      "Adds tactile micro-contrast so materials read as physical rather than plastic or AI-smooth.",
    beforeEffect: "Over-smoothed, waxy surfaces typical of short prompts.",
    afterEffect: "Tactile fur, realistic metal wear, and natural optical grain.",
  },
];

export function PromptEngineeringGuide() {
  const [activeLayerIds, setActiveLayerIds] = useState<string[]>([
    "subject",
    "environment",
    "style",
    "lighting",
  ]);

  const toggleLayer = (id: string) => {
    setActiveLayerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const assembledPrompt = useMemo(() => {
    const selected = GUIDE_LAYERS.filter((layer) => activeLayerIds.includes(layer.id));
    if (selected.length === 0) return "A cat in space";
    return selected.map((l) => l.snippet).join(", ");
  }, [activeLayerIds]);

  const baselineScore = useMemo(() => evaluatePromptQualityLocal("A cat in space"), []);
  const liveScore = useMemo(() => evaluatePromptQualityLocal(assembledPrompt), [assembledPrompt]);

  return (
    <div className="space-y-8">
      {/* Interactive Before & After Prompt Layer Builder */}
      <Card className="border-primary/30">
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Interactive Prompt Layer Builder</CardTitle>
              <CardDescription>
                Toggle prompt engineering layers on and off to see how each element transforms a basic idea (“A cat in space”) and boosts its quality score.
              </CardDescription>
            </div>
            <Badge variant="default" className="w-fit font-mono">
              {activeLayerIds.length}/8 Layers Active
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GUIDE_LAYERS.map((layer) => {
              const active = activeLayerIds.includes(layer.id);
              const Icon = layer.icon;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => toggleLayer(layer.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-all",
                    active
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-accent"
                  )}
                >
                  {active ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-primary" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0" />
                  )}
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{layer.title}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-4 rounded-xl border border-border bg-muted/30 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Before (Basic Idea)
                </span>
                <Badge variant="outline" className="font-mono">
                  {baselineScore.overallScore}/100
                </Badge>
              </div>
              <p className="font-mono text-sm">“A cat in space”</p>
              <Progress value={baselineScore.overallScore} indicatorClassName="bg-muted-foreground/60" />
            </div>

            <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
              <ArrowRight className="h-5 w-5 text-primary" />
            </div>

            <div className="lg:col-span-7 rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  After (Engineered Prompt)
                </span>
                <Badge variant="success" className="font-mono">
                  Score {liveScore.overallScore}/100 (Grade {liveScore.grade})
                </Badge>
              </div>
              <p className="font-mono text-xs leading-relaxed text-foreground">
                {assembledPrompt}
              </p>
              <Progress value={liveScore.overallScore} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 8 Component Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {GUIDE_LAYERS.map((layer) => {
          const Icon = layer.icon;
          return (
            <Card key={layer.id} className="transition-colors hover:border-primary/40">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <CardTitle className="text-base">{layer.title}</CardTitle>
                  </div>
                </div>
                <CardDescription className="pt-1 leading-relaxed">
                  {layer.explanation}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 text-xs">
                <div className="rounded-lg border border-border bg-muted/40 p-3 font-mono text-foreground/90">
                  “{layer.snippet}”
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-md border border-border/70 bg-background p-2.5">
                    <p className="font-semibold text-muted-foreground mb-0.5">Without {layer.title}</p>
                    <p className="text-muted-foreground leading-relaxed">{layer.beforeEffect}</p>
                  </div>
                  <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-2.5">
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 mb-0.5">
                      With {layer.title}
                    </p>
                    <p className="text-foreground/85 leading-relaxed">{layer.afterEffect}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
