import { useState } from "react";
import { Download, Copy, Check, Sparkles } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { copyToClipboard, downloadImage } from "@/utils/download";
import { useToast } from "@/hooks/useToast";
import type { GeneratedImage } from "@/types/prompt";

interface ImagePreviewModalProps {
  image: GeneratedImage | null;
  onClose: () => void;
}

export function ImagePreviewModal({ image, onClose }: ImagePreviewModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!image) return null;

  const handleCopy = async () => {
    const ok = await copyToClipboard(image.promptUsed);
    if (ok) {
      setCopied(true);
      toast({ title: "Prompt copied to clipboard", variant: "success" });
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <Dialog open={Boolean(image)} onOpenChange={(open) => !open && onClose()} maxWidthClass="max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-5">
        <div className="lg:col-span-3 flex items-center justify-center bg-black/90 p-4 min-h-[320px] max-h-[80vh]">
          <img
            src={image.imageUrl}
            alt={image.variationName}
            className="max-h-[72vh] w-auto rounded-lg object-contain"
          />
        </div>

        <div className="lg:col-span-2 flex flex-col justify-between space-y-4 p-6">
          <div className="space-y-4 pr-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{image.variationName}</Badge>
              <Badge variant="secondary">{image.style}</Badge>
              <Badge variant="outline">{image.aspectRatio}</Badge>
              {image.demoMode && <Badge variant="warning">Demo Mode Preview</Badge>}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Prompt Used
              </p>
              <div className="max-h-60 overflow-y-auto rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
                {image.promptUsed}
              </div>
            </div>

            {image.revisedPrompt && (
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Provider Revised Prompt
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">{image.revisedPrompt}</p>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Provider: {image.provider}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={handleCopy} className="flex-1">
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy Prompt"}
            </Button>
            <Button
              type="button"
              onClick={() => downloadImage(image.imageUrl, `${image.variationName}-${image.id.slice(0, 6)}`)}
              className="flex-1"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
