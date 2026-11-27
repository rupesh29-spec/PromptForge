import { PromptEngineeringGuide } from "@/components/guide/PromptEngineeringGuide";
import { Badge } from "@/components/ui/badge";

export function GuidePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-border pb-5">
        <Badge variant="default">Educational Reference</Badge>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Prompt Engineering Guide</h1>
        <p className="max-w-3xl text-sm text-muted-foreground leading-relaxed">
          Learn the eight core building blocks behind high-performing text-to-image prompts and experiment interactively with before-and-after transformations.
        </p>
      </div>

      <PromptEngineeringGuide />
    </div>
  );
}
