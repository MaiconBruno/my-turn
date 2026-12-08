import { QueryClient } from '@tanstack/react-query';

/** Cria o QueryClient da aplicação. Nos testes, `src/test/render.tsx` cria um por teste. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, refetchOnWindowFocus: true },
    },
  });
}
