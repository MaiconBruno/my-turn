import { createFileRoute } from '@tanstack/react-router';
import { NewReservationPage } from '@/features/reservations/components/NewReservationPage';
import { isDate } from '@/lib/date';

interface Search {
  recurso?: string;
  data?: string;
}

export const Route = createFileRoute('/_app/reservas/nova')({
  validateSearch: ({ recurso, data }: Record<string, unknown>): Search => ({
    recurso: typeof recurso === 'string' ? recurso : undefined,
    data: isDate(data) ? data : undefined,
  }),
  component: NewReservationRoute,
});

function NewReservationRoute() {
  const { recurso, data } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <NewReservationPage
      resourceId={recurso}
      date={data}
      onResourceChange={(value) => void navigate({ search: { recurso: value, data } })}
    />
  );
}
