import { createFileRoute } from '@tanstack/react-router';
import { NotificationsPage } from '@/features/notifications/components/NotificationsPage';
import { toPage } from '@/lib/pagination';

export const Route = createFileRoute('/_app/notificacoes')({
  validateSearch: ({ pagina }: Record<string, unknown>): { pagina?: number } => ({
    pagina: toPage(pagina),
  }),
  component: NotificationsRoute,
});

function NotificationsRoute() {
  const { pagina } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <NotificationsPage
      page={pagina ?? 1}
      onPageChange={(page) => void navigate({ search: { pagina: toPage(page) } })}
    />
  );
}
