import { createFileRoute } from '@tanstack/react-router';
import type { AgendaViewMode } from '@/components/shared/agenda/types';
import { ResourceAgendaPage } from '@/features/reservations/components/ResourceAgendaPage';
import { isDate, today } from '@/lib/date';

const VIEWS = { dia: 'day', semana: 'week', mes: 'month' } as const;
type Slug = keyof typeof VIEWS;

interface Search {
  visao?: Slug;
  data?: string;
}

export const Route = createFileRoute('/_app/recursos/$id')({
  validateSearch: ({ visao, data }: Record<string, unknown>): Search => ({
    visao: Object.hasOwn(VIEWS, String(visao)) ? (visao as Slug) : undefined,
    data: isDate(data) ? data : undefined,
  }),
  component: AgendaRoute,
});

function AgendaRoute() {
  const { id } = Route.useParams();
  const { visao = 'semana', data = today() } = Route.useSearch();
  const navigate = Route.useNavigate();
  const slug = (view: AgendaViewMode) =>
    (Object.keys(VIEWS) as Slug[]).find((key) => VIEWS[key] === view);
  return (
    <ResourceAgendaPage
      resourceId={id}
      view={VIEWS[visao]}
      date={data}
      onChange={(view, date) =>
        void navigate({
          search: (prev) => ({ ...prev, visao: slug(view), data: date }),
          resetScroll: false,
        })
      }
    />
  );
}
