import { apiClient } from "./api";
import type {
  GeneratedImage,
  ImageGenerateAllRequest,
  ImageGenerateRequest,
} from "@/types/prompt";

export const imageService = {
  async generateImage(payload: ImageGenerateRequest): Promise<GeneratedImage> {
    const { data } = await apiClient.post<GeneratedImage>("/images/generate", payload);
    return data;
  },

  async generateAllImages(payload: ImageGenerateAllRequest): Promise<GeneratedImage[]> {
    const { data } = await apiClient.post<GeneratedImage[]>("/images/generate-all", payload);
    return data;
  },

  async getGallery(search?: string, style?: string): Promise<GeneratedImage[]> {
    const params: Record<string, string> = {};
    if (search && search.trim()) params.search = search.trim();
    if (style && style !== "All") params.style = style;
    const { data } = await apiClient.get<GeneratedImage[]>("/images/gallery", { params });
    return data;
  },
};
