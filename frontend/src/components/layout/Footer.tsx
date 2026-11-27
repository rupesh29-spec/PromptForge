import { usePromptWorkspace } from "@/hooks/usePromptWorkspace";

export function Footer() {
  const { health } = usePromptWorkspace();

  return (
    <footer className="border-t border-border/70 bg-background/60 py-6 mt-auto">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>PromptForge — AI-Powered Text-to-Image Prompt Engineering Studio</p>
        <p className="font-mono text-[11px]">
          {health
            ? `LLM: ${health.llmProvider} · Image: ${health.imageProvider} · Store: ${health.database}`
            : "Spring Boot 3 + React TypeScript"}
        </p>
      </div>
    </footer>
  );
}
