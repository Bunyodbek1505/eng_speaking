import axios from 'axios';
import type { AxiosError } from 'axios';
import { env } from '@/config/env';
import type { ApiError } from '@/types/api';

export const http = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Response interceptor: normalize errors ─────────────────────────
http.interceptors.response.use(
  (response) => response,
  (
    error: AxiosError<{
      message?: string;
      errors?: Record<string, string[]>;
      error?: { message?: string; code?: string };
    }>,
  ) => {
    const isNetworkError = !error.response;
    const status = error.response?.status ?? 0;
    const message = isNetworkError
      ? "Serverga ulanib bo'lmadi. Backend server ishlayotganini tekshiring."
      : error.response?.data?.message ??
        error.response?.data?.error?.message ??
        error.message ??
        'Unexpected error';
    const errors = error.response?.data?.errors;

    const apiError: ApiError = { status, message, errors };
    return Promise.reject(apiError);
  },
);
