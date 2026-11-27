import { Link } from "react-router-dom";
import { Sparkles, Gauge, GitCompare, Images, ArrowRight } from "lucide-react";
import { PromptInputWorkspace } from "@/components/prompt/PromptInputWorkspace";
import { RecentGenerations } from "@/components/prompt/RecentGenerations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "3 Distinct Creative Angles",
    description: "Realistic, Artistic, and Cinematic variations structured across 7 prompt dimensions.",
  },
  {
    icon: Gauge,
    title: "Transparent Quality Scoring",
    description: "Scores subject, style, lighting, composition, and mood out of 100 before you render.",
  },
  {
    icon: GitCompare,
    title: "Prompt Difference Analyzer",
    description: "See every added detail side by side and understand how it steers the diffusion model.",
  },
  {
    icon: Images,
    title: "Side-by-Side Image Compare",
    description: "Edit prompts, generate all 3 images, preview full-screen, regenerate, and download.",
  },
];

export function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="space-y-5 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">PromptForge Studio</Badge>
          <span className="text-xs text-muted-foreground">
            AI Prompt Engineering &amp; Side-by-Side Image Comparison
          </span>
        </div>

        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Turn a simple idea into studio-grade image prompts.
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg leading-relaxed">
            Enter a short concept, choose a visual style, and PromptForge engineers three distinct
            prompts—scoring every dimension, explaining every enhancement, and generating visual comparisons.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-border/80 bg-card/70 p-4 transition-colors hover:border-primary/40"
            >
              <Icon className="mb-2.5 h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">{title}</h2>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prompt Input Workspace */}
      <section className="space-y-3">
        <PromptInputWorkspace />
      </section>

      {/* Recent Generations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Recent Optimizations</h2>
            <p className="text-sm text-muted-foreground">
              Re-open any previous prompt optimization session or inspect generated images.
            </p>
          </div>
          <Link to="/guide">
            <Button variant="ghost" size="sm">
              Prompt Guide
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <RecentGenerations />
      </section>
    </div>
  );
}
