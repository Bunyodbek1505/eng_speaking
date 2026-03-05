import { useQuery } from '@tanstack/react-query';
import { http } from '@/lib/http';
import { authStore } from '@/store/auth.store';
import type { User } from '@/types/auth';

async function fetchMe(): Promise<User> {
  const res = await http.get<{ ok: boolean; data: User }>('auth/me');
  return res.data.data;
}

export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    enabled: authStore.isAuthenticated(),
    staleTime: 5 * 60 * 1000, // 5 min
    retry: false,
  });
}
