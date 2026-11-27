import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { promptService } from "@/services/promptService";
import { imageService } from "@/services/imageService";
import { extractApiError } from "@/services/api";
import { useToast } from "@/hooks/useToast";
import type {
  GeneratedImage,
  HealthResponse,
  PromptHistoryItem,
  PromptOptimizeRequest,
  PromptOptimizeResponse,
} from "@/types/prompt";

interface PromptWorkspaceContextValue {
  activeResult: PromptOptimizeResponse | null;
  editedPrompts: Record<string, string>;
  imagesByVariation: Record<string, GeneratedImage>;
  history: PromptHistoryItem[];
  health: HealthResponse | null;
  isOptimizing: boolean;
  isGeneratingAll: boolean;
  generatingVariationIds: Record<string, boolean>;
  isLoadingHistory: boolean;
  updateEditedPrompt: (variationId: string, prompt: string) => void;
  resetEditedPrompt: (variationId: string, originalPrompt: string) => void;
  optimizeIdea: (req: PromptOptimizeRequest) => Promise<PromptOptimizeResponse | null>;
  loadOptimization: (id: string) => Promise<PromptOptimizeResponse | null>;
  deleteHistoryItem: (id: string) => Promise<void>;
  generateSingleImage: (variationId: string) => Promise<void>;
  generateAllImages: () => Promise<void>;
  refreshHistory: () => Promise<void>;
}

const PromptWorkspaceContext = createContext<PromptWorkspaceContextValue | null>(null);

export function PromptWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [activeResult, setActiveResult] = useState<PromptOptimizeResponse | null>(null);
  const [editedPrompts, setEditedPrompts] = useState<Record<string, string>>({});
  const [imagesByVariation, setImagesByVariation] = useState<Record<string, GeneratedImage>>({});
  const [history, setHistory] = useState<PromptHistoryItem[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [generatingVariationIds, setGeneratingVariationIds] = useState<Record<string, boolean>>({});
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const refreshHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const items = await promptService.getHistory();
      setHistory(items);
    } catch {
      // Backend might be offline on initial mount; handled gracefully by health badge
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    promptService.getHealth().then(setHealth).catch(() => setHealth(null));
    refreshHistory();
  }, [refreshHistory]);

  const hydrateFromResponse = useCallback((res: PromptOptimizeResponse) => {
    setActiveResult(res);
    const promptMap: Record<string, string> = {};
    res.variations.forEach((v) => {
      promptMap[v.id] = v.optimizedPrompt;
    });
    setEditedPrompts(promptMap);

    const imgMap: Record<string, GeneratedImage> = {};
    (res.images || []).forEach((img) => {
      if (img.variationId) {
        imgMap[img.variationId] = img;
      }
    });
    setImagesByVariation(imgMap);
  }, []);

  const optimizeIdea = useCallback(
    async (req: PromptOptimizeRequest): Promise<PromptOptimizeResponse | null> => {
      setIsOptimizing(true);
      try {
        const res = await promptService.optimizePrompt(req);
        hydrateFromResponse(res);
        refreshHistory();
        toast({
          title: "3 prompts engineered",
          description: res.demoMode
            ? "Generated in Demo Mode using structured prompt engineering heuristics."
            : `Optimized via ${res.llmProvider}.`,
          variant: "success",
        });
        return res;
      } catch (err) {
        toast({
          title: "Optimization failed",
          description: extractApiError(err),
          variant: "error",
        });
        return null;
      } finally {
        setIsOptimizing(false);
      }
    },
    [hydrateFromResponse, refreshHistory, toast]
  );

  const loadOptimization = useCallback(
    async (id: string): Promise<PromptOptimizeResponse | null> => {
      try {
        const res = await promptService.getOptimizationById(id);
        hydrateFromResponse(res);
        return res;
      } catch (err) {
        toast({
          title: "Unable to load session",
          description: extractApiError(err),
          variant: "error",
        });
        return null;
      }
    },
    [hydrateFromResponse, toast]
  );

  const deleteHistoryItem = useCallback(
    async (id: string) => {
      try {
        await promptService.deleteHistoryItem(id);
        setHistory((prev) => prev.filter((item) => item.id !== id));
        if (activeResult?.id === id) {
          setActiveResult(null);
          setImagesByVariation({});
        }
        toast({ title: "History item removed", variant: "default" });
      } catch (err) {
        toast({
          title: "Could not delete item",
          description: extractApiError(err),
          variant: "error",
        });
      }
    },
    [activeResult, toast]
  );

  const updateEditedPrompt = useCallback((variationId: string, prompt: string) => {
    setEditedPrompts((prev) => ({ ...prev, [variationId]: prompt }));
  }, []);

  const resetEditedPrompt = useCallback((variationId: string, originalPrompt: string) => {
    setEditedPrompts((prev) => ({ ...prev, [variationId]: originalPrompt }));
  }, []);

  const generateSingleImage = useCallback(
    async (variationId: string) => {
      if (!activeResult) return;
      const variation = activeResult.variations.find((v) => v.id === variationId);
      if (!variation) return;

      const promptToUse = (editedPrompts[variationId] || variation.optimizedPrompt).trim();
      setGeneratingVariationIds((prev) => ({ ...prev, [variationId]: true }));
      try {
        const img = await imageService.generateImage({
          optimizationId: activeResult.id,
          variationId: variation.id,
          variationName: variation.variationName,
          prompt: promptToUse,
          style: activeResult.style,
          mood: activeResult.mood ?? undefined,
          lighting: activeResult.lighting ?? undefined,
          aspectRatio: activeResult.aspectRatio,
        });
        setImagesByVariation((prev) => ({ ...prev, [variationId]: img }));
        refreshHistory();
        toast({
          title: `${variation.variationName} generated`,
          description: img.demoMode
            ? "Rendered in Demo Mode (configure API key for live model output)."
            : `Generated via ${img.provider}.`,
          variant: "success",
        });
      } catch (err) {
        toast({
          title: "Image generation failed",
          description: extractApiError(err),
          variant: "error",
        });
      } finally {
        setGeneratingVariationIds((prev) => ({ ...prev, [variationId]: false }));
      }
    },
    [activeResult, editedPrompts, refreshHistory, toast]
  );

  const generateAllImages = useCallback(async () => {
    if (!activeResult) return;
    setIsGeneratingAll(true);
    const loadingFlags: Record<string, boolean> = {};
    activeResult.variations.forEach((v) => {
      loadingFlags[v.id] = true;
    });
    setGeneratingVariationIds(loadingFlags);

    try {
      const generated = await imageService.generateAllImages({
        optimizationId: activeResult.id,
        style: activeResult.style,
        mood: activeResult.mood ?? undefined,
        lighting: activeResult.lighting ?? undefined,
        aspectRatio: activeResult.aspectRatio,
        variations: activeResult.variations.map((v) => ({
          variationId: v.id,
          variationName: v.variationName,
          prompt: (editedPrompts[v.id] || v.optimizedPrompt).trim(),
        })),
      });

      const nextMap: Record<string, GeneratedImage> = { ...imagesByVariation };
      generated.forEach((img) => {
        if (img.variationId) {
          nextMap[img.variationId] = img;
        }
      });
      setImagesByVariation(nextMap);
      refreshHistory();
      toast({
        title: "All 3 images generated",
        description: generated[0]?.demoMode
          ? "Side-by-side Demo Mode previews ready for comparison."
          : "All three variations rendered for side-by-side comparison.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Batch image generation failed",
        description: extractApiError(err),
        variant: "error",
      });
    } finally {
      setIsGeneratingAll(false);
      setGeneratingVariationIds({});
    }
  }, [activeResult, editedPrompts, imagesByVariation, refreshHistory, toast]);

  return (
    <PromptWorkspaceContext.Provider
      value={{
        activeResult,
        editedPrompts,
        imagesByVariation,
        history,
        health,
        isOptimizing,
        isGeneratingAll,
        generatingVariationIds,
        isLoadingHistory,
        updateEditedPrompt,
        resetEditedPrompt,
        optimizeIdea,
        loadOptimization,
        deleteHistoryItem,
        generateSingleImage,
        generateAllImages,
        refreshHistory,
      }}
    >
      {children}
    </PromptWorkspaceContext.Provider>
  );
}

export function usePromptWorkspace() {
  const ctx = useContext(PromptWorkspaceContext);
  if (!ctx) throw new Error("usePromptWorkspace must be used within PromptWorkspaceProvider");
  return ctx;
}
