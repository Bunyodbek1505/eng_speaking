import { http } from '@/lib/http';
import type { User } from '@/types/auth';

export const userService = {
  getMe() {
    return http.get<User>('/users/me').then((res) => res.data);
  },
};
