import { useCallback, useEffect, useState } from "react";
import { Search, Download, Copy, Check, Maximize2, Images } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ImagePreviewModal } from "@/components/results/ImagePreviewModal";
import { VISUAL_STYLES } from "@/components/prompt/PromptInputWorkspace";
import { imageService } from "@/services/imageService";
import { extractApiError } from "@/services/api";
import { copyToClipboard, downloadImage } from "@/utils/download";
import { useToast } from "@/hooks/useToast";
import type { GeneratedImage } from "@/types/prompt";

export function GalleryGrid() {
  const { toast } = useToast();
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [search, setSearch] = useState("");
  const [styleFilter, setStyleFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [preview, setPreview] = useState<GeneratedImage | null>(null);

  const fetchGallery = useCallback(async (q: string, st: string) => {
    setLoading(true);
    try {
      const data = await imageService.getGallery(q, st);
      setImages(data);
    } catch (err) {
      toast({
        title: "Failed to load gallery",
        description: extractApiError(err),
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchGallery(search, styleFilter);
    }, 220);
    return () => clearTimeout(timer);
  }, [search, styleFilter, fetchGallery]);

  const handleCopy = async (id: string, prompt: string) => {
    const ok = await copyToClipboard(prompt);
    if (ok) {
      setCopiedId(id);
      toast({ title: "Prompt copied", variant: "success" });
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search prompts, variations, or keywords..."
            className="pl-9"
          />
        </div>

        <div className="w-full sm:w-52">
          <Select value={styleFilter} onChange={(e) => setStyleFilter(e.target.value)}>
            <option value="All">All Styles</option>
            {VISUAL_STYLES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-72 w-full rounded-xl" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Images className="mb-3 h-9 w-9 text-muted-foreground/60" />
            <p className="text-base font-medium">No generated images found</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {search || styleFilter !== "All"
                ? "Try clearing your search or style filter to view all generated images."
                : "Optimize a prompt in the Workspace and generate images to populate your gallery."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((item) => (
            <Card key={item.id} className="group overflow-hidden flex flex-col">
              <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-muted/40">
                <img
                  src={item.imageUrl}
                  alt={item.variationName}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
                  <Badge variant="secondary" className="bg-background/85 backdrop-blur-sm">
                    {item.style}
                  </Badge>
                  {item.demoMode && <Badge variant="warning">Demo</Badge>}
                </div>
                <button
                  type="button"
                  onClick={() => setPreview(item)}
                  aria-label="Open image preview"
                  className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/20 bg-black/60 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              <CardContent className="flex flex-1 flex-col justify-between space-y-3 p-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">{item.variationName}</span>
                    <span className="font-mono text-muted-foreground">{item.aspectRatio}</span>
                  </div>
                  <p className="line-clamp-2 font-mono text-xs text-muted-foreground leading-relaxed">
                    {item.promptUsed}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleCopy(item.id, item.promptUsed)}
                  >
                    {copiedId === item.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="flex-1"
                    onClick={() => downloadImage(item.imageUrl, `${item.variationName}-${item.id.slice(0, 6)}`)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ImagePreviewModal image={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
