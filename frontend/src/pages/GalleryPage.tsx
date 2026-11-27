import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { Badge } from "@/components/ui/badge";

export function GalleryPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-5">
        <Badge variant="default">Visual Archive</Badge>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Generated Image Gallery</h1>
        <p className="text-sm text-muted-foreground">
          Browse, search, filter, preview, and download images generated across your prompt optimization sessions.
        </p>
      </div>

      <GalleryGrid />
    </div>
  );
}
