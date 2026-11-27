import type { PromptQualityScore } from "@/types/prompt";

const SUBJECT_CUES = [
  "texture", "detail", "fur", "expression", "posture", "eyes", "silhouette",
  "grain", "proportions", "ancient", "intricate", "surface", "tactile", "visor", "helmet"
];
const STYLE_CUES = [
  "photorealistic", "cinematic", "anime", "digital art", "3d render", "watercolor",
  "minimalist", "fantasy art", "editorial", "fine art", "oil", "brushwork", "film", "color grading"
];
const LIGHTING_CUES = [
  "light", "lighting", "rim", "backlight", "golden hour", "neon", "volumetric",
  "chiaroscuro", "shadow", "specular", "glow", "luminous", "ambient", "god rays", "highlights"
];
const COMPOSITION_CUES = [
  "framing", "angle", "close-up", "wide shot", "low-angle", "eye-level", "depth of field",
  "bokeh", "lens", "85mm", "35mm", "anamorphic", "rule-of-thirds", "golden-ratio", "foreground"
];
const MOOD_CUES = [
  "mood", "atmosphere", "atmospheric", "serene", "dramatic", "mystical", "ethereal",
  "suspenseful", "awe-inspiring", "tranquil", "intimate", "evocative", "epic", "haze", "mist"
];

function countMatches(lower: string, cues: string[]): number {
  return cues.filter((cue) => lower.includes(cue)).length;
}

export function evaluatePromptQualityLocal(prompt: string): PromptQualityScore {
  if (!prompt.trim()) {
    return {
      overallScore: 0,
      grade: "D",
      subjectClarity: 0,
      styleSpecificity: 0,
      lightingDetails: 0,
      compositionDetails: 0,
      moodAtmosphere: 0,
      suggestions: ["Start by describing a subject."],
    };
  }

  const lower = prompt.toLowerCase();
  const wordCount = lower.trim().split(/\s+/).length;

  let subjectClarity = Math.min(20, (wordCount >= 3 ? 6 : 3) + (wordCount >= 8 ? 3 : 0) + (wordCount >= 20 ? 3 : 0) + Math.min(8, countMatches(lower, SUBJECT_CUES) * 3));
  let styleSpecificity = countMatches(lower, STYLE_CUES) === 0 ? 2 : Math.min(20, 4 + countMatches(lower, STYLE_CUES) * 4);
  const lightingDetails = countMatches(lower, LIGHTING_CUES) === 0 ? 2 : Math.min(20, 4 + countMatches(lower, LIGHTING_CUES) * 4);
  const compositionDetails = countMatches(lower, COMPOSITION_CUES) === 0 ? 2 : Math.min(20, 4 + countMatches(lower, COMPOSITION_CUES) * 4);
  let moodAtmosphere = countMatches(lower, MOOD_CUES) === 0 ? 2 : Math.min(20, 4 + countMatches(lower, MOOD_CUES) * 4);

  const clauses = prompt.split(/[,;.]/).length;
  if (clauses >= 5 && wordCount >= 35) {
    subjectClarity = Math.min(20, subjectClarity + 2);
    styleSpecificity = Math.min(20, styleSpecificity + 1);
    moodAtmosphere = Math.min(20, moodAtmosphere + 1);
  }

  const overallScore = Math.min(100, subjectClarity + styleSpecificity + lightingDetails + compositionDetails + moodAtmosphere);
  const grade = overallScore >= 90 ? "S" : overallScore >= 80 ? "A" : overallScore >= 65 ? "B" : overallScore >= 45 ? "C" : "D";

  return {
    overallScore,
    grade,
    subjectClarity,
    styleSpecificity,
    lightingDetails,
    compositionDetails,
    moodAtmosphere,
    suggestions: [],
  };
}
