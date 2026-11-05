import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Every backend response is wrapped like this; the payload is in `data`.
export interface ApiResponseMeta {
  requestId: string;
  timestamp: string;
  method: string;
  path: string;
  durationMs?: number;
  count?: number;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  meta: ApiResponseMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    statusCode: number;
    code: string;
    message: string;
    details?: unknown;
  };
  meta: ApiResponseMeta;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("[api]", error?.response?.status, error?.message);
    return Promise.reject(error);
  }
);
