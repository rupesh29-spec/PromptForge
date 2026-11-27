import { useNavigate } from "react-router-dom";
import { Clock, ArrowUpRight, Trash2, Image as ImageIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePromptWorkspace } from "@/hooks/usePromptWorkspace";

export function RecentGenerations() {
  const navigate = useNavigate();
  const { history, isLoadingHistory, loadOptimization, deleteHistoryItem } = usePromptWorkspace();

  const handleOpen = async (id: string) => {
    const res = await loadOptimization(id);
    if (res) navigate("/results");
  };

  if (isLoadingHistory) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-10 text-center">
          <Clock className="mb-3 h-7 w-7 text-muted-foreground/70" />
          <p className="text-sm font-medium">No recent prompt sessions yet</p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Submit an idea above to engineer three prompt variations, compare quality scores, and render side-by-side images.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {history.slice(0, 6).map((item) => (
        <Card
          key={item.id}
          className="group flex flex-col justify-between transition-all hover:border-primary/40 hover:shadow-md"
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <Badge variant="secondary">{item.style}</Badge>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs text-emerald-500 font-medium">
                  {item.originalScore} → {item.bestOptimizedScore}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={() => deleteHistoryItem(item.id)}
                  aria-label="Delete history item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <CardTitle className="line-clamp-2 pt-2 text-sm font-medium leading-snug">
              “{item.originalPrompt}”
            </CardTitle>
          </CardHeader>

          <CardContent className="flex items-center justify-between pt-0 text-xs text-muted-foreground">
            <div className="flex items-center gap-2 font-mono">
              <span>{item.aspectRatio}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                {item.imageCount} imgs
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => handleOpen(item.id)}
            >
              Inspect
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
