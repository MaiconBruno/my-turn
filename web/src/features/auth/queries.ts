import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { changeRequiredPassword, fetchSession, login, logout } from './api';

export const authKeys = { session: ['auth', 'session'] as const };

export const sessionQuery = queryOptions({ queryKey: authKeys.session, queryFn: fetchSession });

export function useLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: login,
    onSuccess: async (user) => {
      queryClient.setQueryData(authKeys.session, user);
      await navigate({ to: user.mustChangePassword ? '/trocar-senha' : '/' });
    },
  });
}

export function useChangeRequiredPassword() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: changeRequiredPassword,
    onSuccess: async (user) => {
      queryClient.setQueryData(authKeys.session, user);
      await navigate({ to: '/' });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      // Nada do usuário anterior pode sobrar no cache.
      queryClient.clear();
      await navigate({ to: '/login' });
    },
  });
}
