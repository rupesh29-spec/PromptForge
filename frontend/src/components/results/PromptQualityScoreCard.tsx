import { useState } from "react";
import { Gauge, TrendingUp, Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { OptimizedPromptVariation, PromptQualityScore } from "@/types/prompt";

interface PromptQualityScoreCardProps {
  originalPrompt: string;
  originalScore: PromptQualityScore;
  variations: OptimizedPromptVariation[];
}

export function PromptQualityScoreCard({
  originalPrompt,
  originalScore,
  variations,
}: PromptQualityScoreCardProps) {
  const [selectedId, setSelectedId] = useState(variations[0]?.id ?? "");
  const activeVariation = variations.find((v) => v.id === selectedId) ?? variations[0];

  if (!activeVariation) return null;

  const optScore = activeVariation.qualityScore;
  const delta = optScore.overallScore - originalScore.overallScore;

  const dimensions: Array<{
    label: string;
    orig: number;
    opt: number;
  }> = [
    { label: "Subject Clarity", orig: originalScore.subjectClarity, opt: optScore.subjectClarity },
    { label: "Style Specificity", orig: originalScore.styleSpecificity, opt: optScore.styleSpecificity },
    { label: "Lighting Details", orig: originalScore.lightingDetails, opt: optScore.lightingDetails },
    { label: "Composition Details", orig: originalScore.compositionDetails, opt: optScore.compositionDetails },
    { label: "Mood & Atmosphere", orig: originalScore.moodAtmosphere, opt: optScore.moodAtmosphere },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="h-4 w-4 text-primary" />
            Prompt Quality Score Breakdown
          </CardTitle>
          <CardDescription>
            Transparent 5-dimension prompt engineering rubric comparing your original idea vs. optimized prompt.
          </CardDescription>
        </div>

        <Tabs value={activeVariation.id} onValueChange={setSelectedId} className="w-auto">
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Original Prompt Score
              </span>
              <Badge variant="outline">Grade {originalScore.grade}</Badge>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono">{originalScore.overallScore}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
            </div>
            <p className="mt-2 line-clamp-2 font-mono text-xs text-muted-foreground">
              “{originalPrompt}”
            </p>
          </div>

          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-primary">
                {activeVariation.variationName}
              </span>
              <Badge variant="success">
                <TrendingUp className="h-3 w-3" />
                {delta >= 0 ? `+${delta}` : delta} pts · Grade {optScore.grade}
              </Badge>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono text-primary">{optScore.overallScore}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
            </div>
            <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
              {activeVariation.styleDescription}
            </p>
          </div>
        </div>

        <div className="space-y-3.5">
          {dimensions.map((dim) => (
            <div key={dim.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{dim.label}</span>
                <div className="flex items-center gap-3 font-mono">
                  <span className="text-muted-foreground">Original: {dim.orig}/20</span>
                  <span className="font-semibold text-primary">Optimized: {dim.opt}/20</span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <Progress value={dim.orig} max={20} indicatorClassName="bg-muted-foreground/50" />
                <Progress value={dim.opt} max={20} indicatorClassName="bg-primary" />
              </div>
            </div>
          ))}
        </div>

        {originalScore.suggestions.length > 0 && (
          <div className="rounded-lg border border-border/80 bg-secondary/30 p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              What was missing in the original prompt
            </p>
            <ul className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
              {originalScore.suggestions.map((suggestion, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-amber-500">•</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
