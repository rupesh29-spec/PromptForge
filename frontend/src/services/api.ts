import axios, { AxiosError } from "axios";
import type { ApiErrorPayload } from "@/types/prompt";

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

export const apiClient = axios.create({
  baseURL,
  timeout: 95000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorPayload>;
    const data = axiosErr.response?.data;
    if (data?.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
      return Object.values(data.fieldErrors).join(" ");
    }
    if (data?.message) {
      return data.message;
    }
    if (axiosErr.code === "ECONNABORTED") {
      return "The request timed out while waiting for the AI provider.";
    }
    if (!axiosErr.response) {
      return "Cannot reach PromptForge backend API. Ensure the Spring Boot server is running on port 8080.";
    }
    return `Request failed (${axiosErr.response.status}).`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error occurred.";
}
