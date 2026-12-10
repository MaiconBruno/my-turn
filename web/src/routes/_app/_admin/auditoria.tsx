import { createFileRoute } from '@tanstack/react-router';
import { AuditPage } from '@/features/audit/components/AuditPage';
import { AREA_LABELS, TYPE_LABELS } from '@/features/audit/labels';

interface Search {
  tipo?: string;
  area?: string;
  pagina?: number;
}

export const Route = createFileRoute('/_app/_admin/auditoria')({
  validateSearch: ({ tipo, area, pagina }: Record<string, unknown>): Search => ({
    tipo: Object.hasOwn(TYPE_LABELS, String(tipo)) ? String(tipo) : undefined,
    area: Object.hasOwn(AREA_LABELS, String(area)) ? String(area) : undefined,
    pagina: Number(pagina) > 1 ? Math.trunc(Number(pagina)) : undefined,
  }),
  component: AuditRoute,
});

function AuditRoute() {
  const { tipo, area, pagina } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <AuditPage
      filters={{ type: tipo, area, page: pagina }}
      onChange={(next) =>
        void navigate({
          search: { tipo: next.type, area: next.area, pagina: next.page },
          resetScroll: false,
        })
      }
    />
  );
}
