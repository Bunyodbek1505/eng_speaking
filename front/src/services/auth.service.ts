import { http } from '@/lib/http';
import type { LoginRequest, LoginResponse } from '@/types/auth';

export const authService = {
  login(data: LoginRequest) {
    return http.post<LoginResponse>('/auth/login', data).then((res) => res.data);
  },

  logout() {
    return http.post('/auth/logout');
  },
};
