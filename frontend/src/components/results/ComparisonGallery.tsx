import { useState } from "react";
import {
  Download,
  Copy,
  Check,
  RefreshCw,
  Maximize2,
  Images,
  Sparkles,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ImagePreviewModal } from "@/components/results/ImagePreviewModal";
import { copyToClipboard, downloadImage } from "@/utils/download";
import { useToast } from "@/hooks/useToast";
import type { GeneratedImage, OptimizedPromptVariation } from "@/types/prompt";

interface ComparisonGalleryProps {
  variations: OptimizedPromptVariation[];
  editedPrompts: Record<string, string>;
  imagesByVariation: Record<string, GeneratedImage>;
  generatingVariationIds: Record<string, boolean>;
  isGeneratingAll: boolean;
  onGenerateSingle: (variationId: string) => void;
  onGenerateAll: () => void;
}

export function ComparisonGallery({
  variations,
  editedPrompts,
  imagesByVariation,
  generatingVariationIds,
  isGeneratingAll,
  onGenerateSingle,
  onGenerateAll,
}: ComparisonGalleryProps) {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<GeneratedImage | null>(null);

  const anyDemoImage = Object.values(imagesByVariation).some((img) => img.demoMode);

  const handleCopy = async (variationId: string, prompt: string) => {
    const ok = await copyToClipboard(prompt);
    if (ok) {
      setCopiedId(variationId);
      toast({ title: "Prompt copied", variant: "success" });
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <Images className="h-5 w-5 text-primary" />
            Side-by-Side Image Comparison
          </h2>
          <p className="text-sm text-muted-foreground">
            Render all three prompt interpretations together to compare visual composition, lighting, and style.
          </p>
        </div>

        <Button type="button" onClick={onGenerateAll} disabled={isGeneratingAll} size="lg">
          {isGeneratingAll ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating All 3...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate All 3 Images
            </>
          )}
        </Button>
      </div>

      {anyDemoImage && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <span className="font-semibold">Demo Mode Active:</span> No external image API key is configured, so
            PromptForge is rendering prompt-reactive procedural previews. Set{" "}
            <code className="font-mono">PROMPTFORGE_IMAGE_API_KEY</code> (OpenAI, Stability AI, or FLUX) to generate live diffusion images.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {variations.map((variation) => {
          const img = imagesByVariation[variation.id];
          const isLoading = Boolean(generatingVariationIds[variation.id]);
          const promptText = editedPrompts[variation.id] || variation.optimizedPrompt;

          return (
            <Card key={variation.id} className="flex flex-col overflow-hidden">
              <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-muted/50">
                {isLoading ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4">
                    <Skeleton className="h-full w-full absolute inset-0 rounded-none" />
                    <Loader2 className="relative z-10 h-6 w-6 animate-spin text-primary" />
                    <span className="relative z-10 text-xs font-medium text-muted-foreground">
                      Generating {variation.variationName}...
                    </span>
                  </div>
                ) : img ? (
                  <div className="group relative h-full w-full">
                    <img
                      src={img.imageUrl}
                      alt={variation.variationName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                      {img.demoMode && <Badge variant="warning">Demo Mode</Badge>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewImage(img)}
                      aria-label="Full-screen preview"
                      className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/20 bg-black/60 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                    <Images className="h-7 w-7 text-muted-foreground/60" />
                    <p className="text-xs font-medium text-muted-foreground">
                      Ready to generate {variation.variationName}
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onGenerateSingle(variation.id)}
                    >
                      Generate Preview
                    </Button>
                  </div>
                )}
              </div>

              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-sm">{variation.variationName}</CardTitle>
                  <Badge variant="secondary" className="font-mono">
                    Score {variation.qualityScore.overallScore}/100
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between space-y-3 pt-0">
                <p className="line-clamp-3 font-mono text-xs leading-relaxed text-muted-foreground">
                  {promptText}
                </p>

                <ul className="space-y-1 text-xs text-muted-foreground">
                  {variation.keyEnhancements.slice(0, 2).map((enh, idx) => (
                    <li key={idx} className="truncate">
                      • {enh}
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-3 gap-1.5 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(variation.id, promptText)}
                  >
                    {copiedId === variation.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!img || isLoading}
                    onClick={() =>
                      img && downloadImage(img.imageUrl, `${variation.variationName}-${img.id.slice(0, 6)}`)
                    }
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isLoading}
                    onClick={() => onGenerateSingle(variation.id)}
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
                    {img ? "Redo" : "Render"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </section>
  );
}
