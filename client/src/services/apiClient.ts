import axios, { AxiosError } from "axios";
import type { ApiErrorPayload } from "@/types/patient";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.toString().replace(/\/+$/, "") ||
  "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorPayload>;
    const payload = axiosError.response?.data;
    if (payload?.error?.message) {
      return payload.error.message;
    }
    if (axiosError.code === "ECONNABORTED") {
      return "Request timed out while contacting the server.";
    }
    if (!axiosError.response) {
      return "Unable to reach the server. Please verify the backend is running.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
