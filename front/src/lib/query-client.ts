import { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { ApiError } from '@/types/api';

function handleGlobalError(error: unknown) {
  const apiError = error as Partial<ApiError>;
  if (apiError?.status !== 401) {
    toast.error(apiError?.message ?? 'Something went wrong');
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = (error as Partial<ApiError>)?.status;
        // Don't retry on 4xx errors (except 408 Request Timeout & 429 Too Many Requests)
        if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) {
          return false;
        }
        return failureCount < 2;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: handleGlobalError,
    },
  },
});
