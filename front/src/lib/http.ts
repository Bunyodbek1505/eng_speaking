import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import type { ApiError } from '@/types/api';
import { authStore } from '@/store/auth.store';

export const http = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor: attach token ──────────────────────────────
http.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = authStore.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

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

    // If 401 — clear auth and redirect to login
    if (status === 401) {
      authStore.clearAuth();
      const currentPath = window.location.pathname;
      if (currentPath !== '/login') {
        window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
      }
    }

    const apiError: ApiError = { status, message, errors };
    return Promise.reject(apiError);
  },
);
