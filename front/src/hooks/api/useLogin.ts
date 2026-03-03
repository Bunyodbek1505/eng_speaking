import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { authStore } from '@/store/auth.store';
import { queryClient } from '@/lib/query-client';
import type { LoginRequest, LoginResponse } from '@/types/auth';
import type { ApiError } from '@/types/api';

export function useLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  return useMutation<LoginResponse, ApiError, LoginRequest>({
    mutationFn: authService.login,
    onSuccess: (data) => {
      authStore.setAuth(data.accessToken, data.user);
      queryClient.invalidateQueries({ queryKey: ['auth'] });
      toast.success('Logged in successfully');

      const redirect = searchParams.get('redirect') ?? '/dashboard';
      navigate(redirect, { replace: true });
    },
    onError: (error) => {
      toast.error(error.message ?? 'Login failed');
    },
  });
}
