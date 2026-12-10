import type { QueryClient } from '@tanstack/react-query';
import { createRouter, type RouterHistory } from '@tanstack/react-router';
import { RouteError, RoutePending } from './components/shared/RouteFallback';
import { authKeys } from './features/auth/queries';
import { onUnauthorized } from './lib/http';
import { routeTree } from './routeTree.gen';

export interface RouterContext {
  queryClient: QueryClient;
}

/** Cria o router com o QueryClient no contexto. Os testes passam um histórico em memória. */
export function createAppRouter(queryClient: QueryClient, history?: RouterHistory) {
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history,
    defaultPreload: 'intent',
    scrollRestoration: true,
    defaultErrorComponent: RouteError,
    defaultPendingComponent: RoutePending,
  });

  onUnauthorized(() => {
    // Sem sessão em cache não há o que encerrar: é a senha errada ou a consulta de quem não entrou.
    if (!queryClient.getQueryData(authKeys.session)) return;
    queryClient.setQueryData(authKeys.session, null);
    // Nada do usuário anterior pode sobrar no cache.
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.session[0] });
    void router.navigate({ to: '/login' });
  });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
