export type VisualStyle =
  | "Photorealistic"
  | "Cinematic"
  | "Anime"
  | "Digital Art"
  | "3D Render"
  | "Watercolor"
  | "Minimalist"
  | "Fantasy Art";

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3";

export interface PromptOptimizeRequest {
  idea: string;
  style: VisualStyle | string;
  mood?: string;
  lighting?: string;
  aspectRatio: AspectRatio;
}

export interface PromptAnatomy {
  subject: string;
  environment: string;
  artisticStyle: string;
  lighting: string;
  composition: string;
  mood: string;
  detailsAndTextures: string;
}

export interface PromptQualityScore {
  overallScore: number;
  grade: string;
  subjectClarity: number;
  styleSpecificity: number;
  lightingDetails: number;
  compositionDetails: number;
  moodAtmosphere: number;
  suggestions: string[];
}

export interface InfluenceExplanation {
  category: string;
  addition: string;
  visualImpact: string;
}

export interface DiffSegment {
  text: string;
  type: "unchanged" | "added";
}

export interface PromptComparison {
  originalPrompt: string;
  optimizedPrompt: string;
  addedSubjectDetails: string[];
  addedEnvironmentalDetails: string[];
  styleEnhancements: string[];
  lightingEnhancements: string[];
  compositionImprovements: string[];
  moodEnhancements: string[];
  influenceExplanations: InfluenceExplanation[];
  diffSegments: DiffSegment[];
}

export interface OptimizedPromptVariation {
  id: string;
  variationType: "REALISTIC" | "ARTISTIC" | "CINEMATIC" | string;
  variationName: string;
  optimizedPrompt: string;
  styleDescription: string;
  anatomy: PromptAnatomy;
  keyEnhancements: string[];
  explanation: string;
  qualityScore: PromptQualityScore;
  comparison: PromptComparison;
}

export interface GeneratedImage {
  id: string;
  optimizationId?: string | null;
  variationId?: string | null;
  variationName: string;
  promptUsed: string;
  imageUrl: string;
  aspectRatio: AspectRatio | string;
  style: string;
  provider: string;
  demoMode: boolean;
  revisedPrompt?: string | null;
  createdAt: string;
}

export interface PromptOptimizeResponse {
  id: string;
  originalPrompt: string;
  style: string;
  mood?: string | null;
  lighting?: string | null;
  aspectRatio: AspectRatio;
  originalScore: PromptQualityScore;
  variations: OptimizedPromptVariation[];
  images: GeneratedImage[];
  demoMode: boolean;
  llmProvider: string;
  createdAt: string;
}

export interface PromptHistoryItem {
  id: string;
  originalPrompt: string;
  style: string;
  mood?: string | null;
  lighting?: string | null;
  aspectRatio: AspectRatio | string;
  originalScore: number;
  bestOptimizedScore: number;
  variationCount: number;
  imageCount: number;
  demoMode: boolean;
  createdAt: string;
}

export interface ImageGenerateRequest {
  optimizationId?: string;
  variationId?: string;
  variationName?: string;
  prompt: string;
  style?: string;
  mood?: string;
  lighting?: string;
  aspectRatio?: AspectRatio | string;
}

export interface ImageGenerateAllRequest {
  optimizationId?: string;
  style?: string;
  mood?: string;
  lighting?: string;
  aspectRatio?: AspectRatio | string;
  variations: Array<{
    variationId: string;
    variationName: string;
    prompt: string;
  }>;
}

export interface HealthResponse {
  status: string;
  application: string;
  llmProvider: string;
  llmDemoMode: boolean;
  imageProvider: string;
  imageDemoMode: boolean;
  database: string;
  timestamp: string;
}

export interface ApiErrorPayload {
  status?: number;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}
