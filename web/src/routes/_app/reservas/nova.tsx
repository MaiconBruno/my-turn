import { createFileRoute } from '@tanstack/react-router';
import { NewReservationPage } from '@/features/reservations/components/NewReservationPage';
import { toCategory } from '@/features/resources/schemas';
import type { Category } from '@/features/resources/types';
import { isDate } from '@/lib/date';

interface Search {
  categoria?: Category;
  recurso?: string;
  data?: string;
}

export const Route = createFileRoute('/_app/reservas/nova')({
  validateSearch: ({ categoria, recurso, data }: Record<string, unknown>): Search => ({
    categoria: toCategory(categoria),
    recurso: typeof recurso === 'string' ? recurso : undefined,
    data: isDate(data) ? data : undefined,
  }),
  component: NewReservationRoute,
});

function NewReservationRoute() {
  const { categoria, recurso, data } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <NewReservationPage
      resourceId={recurso}
      category={categoria}
      date={data}
      onChoose={(choice) => void navigate({ search: { ...choice, data }, resetScroll: false })}
    />
  );
}
