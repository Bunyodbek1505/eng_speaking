import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/constants/queryKeys';
import { userService } from '@/services/user.service';
import { authStore } from '@/store/auth.store';
import type { User } from '@/types/auth';

export function useMe() {
  return useQuery<User>({
    queryKey: queryKeys.auth.me(),
    queryFn: userService.getMe,
    enabled: authStore.isAuthenticated(),
  });
}
