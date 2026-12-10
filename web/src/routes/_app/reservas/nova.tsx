import { createFileRoute } from '@tanstack/react-router';
import { NewReservationPage } from '@/features/reservations/components/NewReservationPage';
import { toCategory } from '@/features/resources/schemas';
import type { Category } from '@/features/resources/types';
import { isDate } from '@/lib/date';

interface Search {
  categoria?: Category;
  recurso?: string;
  data?: string;
  /** Período escolhido no mapa do espaço (HH:MM), no horário de Brasília. */
  inicio?: string;
  fim?: string;
}

const time = (value: unknown) =>
  typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : undefined;

export const Route = createFileRoute('/_app/reservas/nova')({
  validateSearch: ({ categoria, recurso, data, inicio, fim }: Record<string, unknown>): Search => ({
    categoria: toCategory(categoria),
    recurso: typeof recurso === 'string' ? recurso : undefined,
    data: isDate(data) ? data : undefined,
    inicio: time(inicio),
    fim: time(fim),
  }),
  component: NewReservationRoute,
});

function NewReservationRoute() {
  const { categoria, recurso, data, inicio, fim } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <NewReservationPage
      resourceId={recurso}
      category={categoria}
      date={data}
      start={inicio}
      end={fim}
      onDateChange={(value) =>
        void navigate({ search: (prev) => ({ ...prev, data: value }), resetScroll: false })
      }
      onPeriodChange={(start, end) =>
        void navigate({
          search: (prev) => ({ ...prev, inicio: start, fim: end }),
          replace: true,
          resetScroll: false,
        })
      }
      onChoose={(choice) => void navigate({ search: { ...choice, data }, resetScroll: false })}
    />
  );
}
