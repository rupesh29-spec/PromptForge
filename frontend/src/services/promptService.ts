import { apiClient } from "./api";
import type {
  HealthResponse,
  PromptHistoryItem,
  PromptOptimizeRequest,
  PromptOptimizeResponse,
  PromptQualityScore,
} from "@/types/prompt";

export const promptService = {
  async optimizePrompt(payload: PromptOptimizeRequest): Promise<PromptOptimizeResponse> {
    const { data } = await apiClient.post<PromptOptimizeResponse>("/prompts/optimize", payload);
    return data;
  },

  async scorePrompt(prompt: string): Promise<PromptQualityScore> {
    const { data } = await apiClient.post<PromptQualityScore>("/prompts/score", { prompt });
    return data;
  },

  async getHistory(): Promise<PromptHistoryItem[]> {
    const { data } = await apiClient.get<PromptHistoryItem[]>("/prompts/history");
    return data;
  },

  async getOptimizationById(id: string): Promise<PromptOptimizeResponse> {
    const { data } = await apiClient.get<PromptOptimizeResponse>(`/prompts/${id}`);
    return data;
  },

  async deleteHistoryItem(id: string): Promise<void> {
    await apiClient.delete(`/prompts/history/${id}`);
  },

  async getHealth(): Promise<HealthResponse> {
    const { data } = await apiClient.get<HealthResponse>("/health");
    return data;
  },
};
