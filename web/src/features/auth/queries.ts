import { queryOptions, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import {
  acceptInvitation,
  changeRequiredPassword,
  fetchSession,
  isRateLimited,
  login,
  logout,
} from './api';

export const authKeys = { session: ['auth', 'session'] as const };

export const sessionQuery = queryOptions({ queryKey: authKeys.session, queryFn: fetchSession });

/**
 * Sessão para as guardas de rota. Com o limite de requisições excedido, vale a última sessão
 * conhecida, e a tela de login continua disponível: o limite do login é contado à parte.
 */
export async function loadSession(queryClient: QueryClient) {
  try {
    return { user: await queryClient.query(sessionQuery), rateLimited: false };
  } catch (error) {
    if (!isRateLimited(error)) throw error;
    return { user: queryClient.getQueryData(sessionQuery.queryKey) ?? null, rateLimited: true };
  }
}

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

export function useAcceptInvitation(token: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (input: { name: string; password: string }) => acceptInvitation(token, input),
    onSuccess: async (user) => {
      // Pode haver outra conta aberta neste navegador: nada dela pode sobrar.
      queryClient.clear();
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
