import { useState } from "react";
import { GitCompare, ArrowRight, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import type { OptimizedPromptVariation } from "@/types/prompt";

interface PromptDifferenceAnalyzerProps {
  variations: OptimizedPromptVariation[];
}

export function PromptDifferenceAnalyzer({ variations }: PromptDifferenceAnalyzerProps) {
  const [selectedId, setSelectedId] = useState(variations[0]?.id ?? "");
  const active = variations.find((v) => v.id === selectedId) ?? variations[0];

  if (!active) return null;

  const { comparison } = active;

  const categories = [
    { title: "Added Subject Details", items: comparison.addedSubjectDetails },
    { title: "Added Environmental Details", items: comparison.addedEnvironmentalDetails },
    { title: "Style Enhancements", items: comparison.styleEnhancements },
    { title: "Lighting Enhancements", items: comparison.lightingEnhancements },
    { title: "Composition Improvements", items: comparison.compositionImprovements },
    { title: "Mood Enhancements", items: comparison.moodEnhancements },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-primary" />
            Prompt Difference Analyzer
          </CardTitle>
          <CardDescription>
            Side-by-side comparison showing every added visual cue and how it shapes the generated image.
          </CardDescription>
        </div>

        <Tabs value={active.id} onValueChange={setSelectedId} className="w-auto">
          <TabsList>
            {variations.map((v) => (
              <TabsTrigger key={v.id} value={v.id}>
                {v.variationType === "REALISTIC"
                  ? "Realistic"
                  : v.variationType === "ARTISTIC"
                    ? "Artistic"
                    : "Cinematic"}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-11 lg:items-stretch">
          <div className="lg:col-span-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Original Input
              </span>
              <Badge variant="outline">Raw Idea</Badge>
            </div>
            <p className="font-mono text-sm leading-relaxed text-foreground">
              {comparison.originalPrompt}
            </p>
          </div>

          <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary">
              <ArrowRight className="h-4 w-4 text-primary" />
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Optimized Prompt ({active.variationName})
              </span>
              <Badge variant="default">Highlighted Additions</Badge>
            </div>
            <p className="font-mono text-xs sm:text-sm leading-relaxed">
              {comparison.diffSegments.map((seg, idx) =>
                seg.type === "added" ? (
                  <span
                    key={idx}
                    className="rounded bg-emerald-500/15 px-1 py-0.5 text-emerald-700 dark:text-emerald-300"
                  >
                    {seg.text}
                  </span>
                ) : (
                  <span key={idx} className="font-semibold text-foreground">
                    {seg.text}
                  </span>
                )
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.title} className="rounded-lg border border-border/80 bg-card p-3.5">
              <p className="mb-2 text-xs font-semibold text-foreground">{cat.title}</p>
              {cat.items.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {cat.items.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-[11px] text-secondary-foreground"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Integrated holistically in prompt.</p>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            How Each Enhancement Influences Image Generation
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {comparison.influenceExplanations.map((exp, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/25 p-3.5"
              >
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-foreground">{exp.category}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{exp.visualImpact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
