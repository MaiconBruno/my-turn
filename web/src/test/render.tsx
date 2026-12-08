import { QueryClient } from '@tanstack/react-query';
import { createMemoryHistory } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app';
import { createAppRouter } from '@/router';

/** QueryClient novo por teste, sem nova tentativa: nada de cache vazando entre testes. */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

/**
 * Renderiza a aplicação inteira (providers e router) na rota pedida. Todo teste de tela entra por
 * aqui (web/CLAUDE.md). Devolve o `user` do user-event, o router e o QueryClient.
 */
export async function renderRoute(path: string) {
  const queryClient = createTestQueryClient();
  const history = createMemoryHistory({ initialEntries: [path] });
  const router = createAppRouter(queryClient, history);
  const user = userEvent.setup();

  const result = render(<App queryClient={queryClient} router={router} />);
  await router.load();

  return { ...result, user, router, queryClient, screen };
}
