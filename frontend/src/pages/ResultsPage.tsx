import { Link } from "react-router-dom";
import { Sparkles, ArrowLeft, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PromptVariationCard } from "@/components/results/PromptVariationCard";
import { PromptQualityScoreCard } from "@/components/results/PromptQualityScoreCard";
import { PromptDifferenceAnalyzer } from "@/components/results/PromptDifferenceAnalyzer";
import { ComparisonGallery } from "@/components/results/ComparisonGallery";
import { usePromptWorkspace } from "@/hooks/usePromptWorkspace";

export function ResultsPage() {
  const {
    activeResult,
    editedPrompts,
    imagesByVariation,
    isOptimizing,
    isGeneratingAll,
    generatingVariationIds,
    updateEditedPrompt,
    resetEditedPrompt,
    generateSingleImage,
    generateAllImages,
  } = usePromptWorkspace();

  if (isOptimizing) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!activeResult) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-20 text-center">
          <Layers className="mb-3 h-10 w-10 text-muted-foreground/60" />
          <h1 className="text-xl font-semibold">No active optimization session</h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Start in the Workspace by entering an image idea such as “A cat in space” to generate three optimized prompts and visual comparisons.
          </p>
          <Link to="/" className="mt-6">
            <Button>
              <Sparkles className="h-4 w-4" />
              Go to Workspace
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-10">
      {/* Header summary */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/">
              <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" />
                Workspace
              </Button>
            </Link>
            <Badge variant="secondary">{activeResult.style}</Badge>
            <Badge variant="outline" className="font-mono">
              {activeResult.aspectRatio}
            </Badge>
            {activeResult.mood && <Badge variant="outline">{activeResult.mood}</Badge>}
            {activeResult.lighting && <Badge variant="outline">{activeResult.lighting}</Badge>}
            {activeResult.demoMode && <Badge variant="warning">LLM Demo Mode</Badge>}
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            Optimization Results for “{activeResult.originalPrompt}”
          </h1>
          <p className="text-xs font-mono text-muted-foreground">
            Provider: {activeResult.llmProvider} · Session ID: {activeResult.id.slice(0, 8)}
          </p>
        </div>
      </div>

      {/* 3 Optimized Prompt Variations */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Three Engineered Prompt Interpretations
          </h2>
          <p className="text-sm text-muted-foreground">
            Edit any prompt directly before rendering images, or copy it for external generators.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {activeResult.variations.map((variation) => (
            <PromptVariationCard
              key={variation.id}
              variation={variation}
              editedPrompt={editedPrompts[variation.id] ?? variation.optimizedPrompt}
              hasGeneratedImage={Boolean(imagesByVariation[variation.id])}
              isGenerating={Boolean(generatingVariationIds[variation.id])}
              onEditPrompt={(text) => updateEditedPrompt(variation.id, text)}
              onResetPrompt={() => resetEditedPrompt(variation.id, variation.optimizedPrompt)}
              onGenerateImage={() => generateSingleImage(variation.id)}
            />
          ))}
        </div>
      </section>

      {/* Side-by-Side Image Generation & Comparison */}
      <ComparisonGallery
        variations={activeResult.variations}
        editedPrompts={editedPrompts}
        imagesByVariation={imagesByVariation}
        generatingVariationIds={generatingVariationIds}
        isGeneratingAll={isGeneratingAll}
        onGenerateSingle={generateSingleImage}
        onGenerateAll={generateAllImages}
      />

      {/* Prompt Quality Score */}
      <PromptQualityScoreCard
        originalPrompt={activeResult.originalPrompt}
        originalScore={activeResult.originalScore}
        variations={activeResult.variations}
      />

      {/* Prompt Difference Analyzer */}
      <PromptDifferenceAnalyzer variations={activeResult.variations} />
    </div>
  );
}
