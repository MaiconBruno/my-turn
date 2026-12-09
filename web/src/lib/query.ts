import { QueryClient } from '@tanstack/react-query';

/**
 * Listas que mudam por ação de outras pessoas são buscadas de novo ao entrar na tela, sem
 * esperar o cache vencer.
 */
export const LIVE = { refetchOnMount: 'always' } as const;

/** Cria o QueryClient da aplicação. Nos testes, `src/test/render.tsx` cria um por teste. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, refetchOnWindowFocus: true },
    },
  });
}
