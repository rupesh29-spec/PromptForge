import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Sparkles,
  Layers,
  Images,
  BookOpen,
  Sun,
  Moon,
  Menu,
  X,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/layout/ThemeProvider";
import { usePromptWorkspace } from "@/hooks/usePromptWorkspace";
import { cn } from "@/utils/cn";

const NAV_ITEMS = [
  { to: "/", label: "Workspace", icon: Sparkles },
  { to: "/results", label: "Optimization Results", icon: Layers },
  { to: "/gallery", label: "Gallery", icon: Images },
  { to: "/guide", label: "Prompt Guide", icon: BookOpen },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { health } = usePromptWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDemo = health ? health.llmDemoMode || health.imageDemoMode : true;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-sm sm:text-base">PromptForge</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {health ? (
            <Badge
              variant={isDemo ? "warning" : "success"}
              className="hidden sm:inline-flex font-mono text-[11px]"
              title={`LLM: ${health.llmProvider} | Image: ${health.imageProvider} | DB: ${health.database}`}
            >
              <Activity className="h-3 w-3" />
              {isDemo ? "Demo Mode" : "Live AI"}
            </Badge>
          ) : (
            <Badge variant="outline" className="hidden sm:inline-flex font-mono text-[11px] text-muted-foreground">
              API Offline
            </Badge>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="h-8 w-8"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden h-8 w-8"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
