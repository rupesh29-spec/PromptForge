import { useState } from "react";
import {
  Copy,
  Check,
  Pencil,
  RotateCcw,
  Sparkles,
  ImagePlus,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/useToast";
import { copyToClipboard } from "@/utils/download";
import type { OptimizedPromptVariation } from "@/types/prompt";

interface PromptVariationCardProps {
  variation: OptimizedPromptVariation;
  editedPrompt: string;
  hasGeneratedImage: boolean;
  isGenerating: boolean;
  onEditPrompt: (prompt: string) => void;
  onResetPrompt: () => void;
  onGenerateImage: () => void;
}

export function PromptVariationCard({
  variation,
  editedPrompt,
  hasGeneratedImage,
  isGenerating,
  onEditPrompt,
  onResetPrompt,
  onGenerateImage,
}: PromptVariationCardProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [showAnatomy, setShowAnatomy] = useState(false);
  const [copied, setCopied] = useState(false);

  const isModified = editedPrompt.trim() !== variation.optimizedPrompt.trim();

  const handleCopy = async () => {
    const ok = await copyToClipboard(editedPrompt);
    if (ok) {
      setCopied(true);
      toast({ title: "Copied optimized prompt", variant: "success" });
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const badgeVariant =
    variation.variationType === "REALISTIC"
      ? "default"
      : variation.variationType === "ARTISTIC"
        ? "success"
        : "warning";

  const anatomyEntries = [
    { label: "Subject", value: variation.anatomy.subject },
    { label: "Environment", value: variation.anatomy.environment },
    { label: "Artistic Style", value: variation.anatomy.artisticStyle },
    { label: "Lighting", value: variation.anatomy.lighting },
    { label: "Composition", value: variation.anatomy.composition },
    { label: "Mood", value: variation.anatomy.mood },
    { label: "Details & Textures", value: variation.anatomy.detailsAndTextures },
  ];

  return (
    <Card className="flex flex-col justify-between transition-all hover:border-primary/40">
      <CardHeader className="space-y-3 pb-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant={badgeVariant}>{variation.variationType}</Badge>
          <div className="flex items-center gap-1.5">
            {isModified && <Badge variant="outline">Edited</Badge>}
            <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs font-semibold">
              {variation.qualityScore.overallScore}/100 ({variation.qualityScore.grade})
            </span>
          </div>
        </div>
        <div>
          <CardTitle className="text-base">{variation.variationName}</CardTitle>
          <CardDescription className="mt-1 text-xs leading-relaxed">
            {variation.styleDescription}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Optimized Prompt</span>
            <div className="flex items-center gap-1">
              {isModified && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-[11px]"
                  onClick={() => {
                    onResetPrompt();
                    toast({ title: "Prompt restored to AI output" });
                  }}
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-[11px]"
                onClick={() => setIsEditing((v) => !v)}
              >
                <Pencil className="h-3 w-3" />
                {isEditing ? "Done" : "Edit"}
              </Button>
            </div>
          </div>

          {isEditing ? (
            <Textarea
              value={editedPrompt}
              onChange={(e) => onEditPrompt(e.target.value)}
              className="min-h-[130px] font-mono text-xs leading-relaxed"
            />
          ) : (
            <div className="rounded-lg border border-border/80 bg-muted/40 p-3 font-mono text-xs leading-relaxed text-foreground/95">
              {editedPrompt}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Key Enhancements</p>
          <ul className="space-y-1 text-xs text-muted-foreground">
            {variation.keyEnhancements.slice(0, 4).map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
          <p className="text-[11px] font-medium text-foreground/90 mb-1">Why this prompt works better</p>
          <p className="text-xs leading-relaxed text-muted-foreground">{variation.explanation}</p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowAnatomy((v) => !v)}
            className="flex w-full items-center justify-between rounded-md border border-border/70 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <span>7-Layer Prompt Anatomy</span>
            {showAnatomy ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {showAnatomy && (
            <div className="mt-2 space-y-1.5 rounded-lg border border-border/70 bg-background/60 p-3 text-xs">
              {anatomyEntries.map((entry) => (
                <div key={entry.label}>
                  <span className="font-semibold text-foreground">{entry.label}: </span>
                  <span className="text-muted-foreground">{entry.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="flex-1">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onGenerateImage}
            disabled={isGenerating}
            className="flex-1"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Rendering...
              </>
            ) : (
              <>
                <ImagePlus className="h-3.5 w-3.5" />
                {hasGeneratedImage ? "Regenerate" : "Generate Image"}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
