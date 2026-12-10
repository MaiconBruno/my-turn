import { createFileRoute } from '@tanstack/react-router';
import { NewReservationPage } from '@/features/reservations/components/NewReservationPage';
import { toCategory } from '@/features/resources/schemas';
import type { Category } from '@/features/resources/types';
import { isDate } from '@/lib/date';

interface Search {
  categoria?: Category;
  recurso?: string;
  data?: string;
  /** Período escolhido (HH:MM), no horário de Brasília. */
  inicio?: string;
  fim?: string;
  /** Último dia, na reserva por dia, e unidades de equipamento. */
  ate?: string;
  quantidade?: number;
}

const time = (value: unknown) =>
  typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : undefined;

export const Route = createFileRoute('/_app/reservas/nova')({
  validateSearch: ({
    categoria,
    recurso,
    data,
    inicio,
    fim,
    ate,
    quantidade,
  }: Record<string, unknown>): Search => ({
    categoria: toCategory(categoria),
    recurso: typeof recurso === 'string' ? recurso : undefined,
    data: isDate(data) ? data : undefined,
    inicio: time(inicio),
    fim: time(fim),
    ate: isDate(ate) ? ate : undefined,
    quantidade:
      Number.isInteger(Number(quantidade)) && Number(quantidade) > 1
        ? Number(quantidade)
        : undefined,
  }),
  component: NewReservationRoute,
});

function NewReservationRoute() {
  const { categoria, recurso, data, inicio, fim, ate, quantidade } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <NewReservationPage
      resourceId={recurso}
      category={categoria}
      date={data}
      start={inicio}
      end={fim}
      until={ate}
      quantity={quantidade}
      onChoiceChange={(choice) =>
        void navigate({
          search: (prev) => ({
            ...prev,
            data: choice.date,
            ate: choice.until,
            inicio: choice.start,
            fim: choice.end,
            quantidade: choice.quantity === 1 ? undefined : choice.quantity,
          }),
          replace: true,
          resetScroll: false,
        })
      }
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
