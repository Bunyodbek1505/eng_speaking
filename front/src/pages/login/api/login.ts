import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { http } from '@/lib/http';
import { authStore } from '@/store/auth.store';
import type { LoginRequest, LoginResponse, RegisterRequest } from '@/types/auth';

// ── API: login ────────────────────────────────────────────────
export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await http.post<{ ok: boolean; data: LoginResponse }>('auth/login', data);
  return response.data.data;
};

// ── API: register ─────────────────────────────────────────────
export const register = async (data: RegisterRequest): Promise<LoginResponse> => {
  const response = await http.post<{ ok: boolean; data: LoginResponse }>('auth/register', data);
  return response.data.data;
};

// ── Hook: Login ───────────────────────────────────────────────
export function useLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  return useMutation({
    mutationFn: login,
    onSuccess: ({ token, user }) => {
      authStore.setAuth(token, user);
      const redirect = searchParams.get('redirect') ?? '/lesson';
      navigate(redirect, { replace: true });
    },
  });
}

// ── Hook: Register ────────────────────────────────────────────
export function useRegister() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  return useMutation<LoginResponse, Error, RegisterRequest>({
    mutationFn: register,
    onSuccess: ({ token, user }) => {
      authStore.setAuth(token, user);
      const redirect = searchParams.get('redirect') ?? '/lesson';
      navigate(redirect, { replace: true });
    },
  });
}
