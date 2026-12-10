import { createFileRoute } from '@tanstack/react-router';
import type { AgendaViewMode } from '@/components/shared/agenda/types';
import { ResourceAgendaPage } from '@/features/reservations/components/ResourceAgendaPage';
import { isDate, today } from '@/lib/date';

const VIEWS = { dia: 'day', semana: 'week', mes: 'month' } as const;
type Slug = keyof typeof VIEWS;

interface Search {
  visao?: Slug;
  data?: string;
  /** Período escolhido no mapa do espaço (HH:MM), no horário de Brasília. */
  inicio?: string;
  fim?: string;
}

const time = (value: unknown) =>
  typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : undefined;

export const Route = createFileRoute('/_app/recursos/$id')({
  validateSearch: ({ visao, data, inicio, fim }: Record<string, unknown>): Search => ({
    visao: Object.hasOwn(VIEWS, String(visao)) ? (visao as Slug) : undefined,
    data: isDate(data) ? data : undefined,
    inicio: time(inicio),
    fim: time(fim),
  }),
  component: AgendaRoute,
});

function AgendaRoute() {
  const { id } = Route.useParams();
  const { visao = 'semana', data = today(), inicio, fim } = Route.useSearch();
  const navigate = Route.useNavigate();
  const slug = (view: AgendaViewMode) =>
    (Object.keys(VIEWS) as Slug[]).find((key) => VIEWS[key] === view);
  return (
    <ResourceAgendaPage
      resourceId={id}
      view={VIEWS[visao]}
      date={data}
      start={inicio}
      end={fim}
      onChange={(view, date) =>
        void navigate({
          search: (prev) => ({ ...prev, visao: slug(view), data: date }),
          resetScroll: false,
        })
      }
      onPeriodChange={(start, end) =>
        void navigate({
          search: (prev) => ({ ...prev, inicio: start, fim: end }),
          replace: true,
          resetScroll: false,
        })
      }
    />
  );
}
