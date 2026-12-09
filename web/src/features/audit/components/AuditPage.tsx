import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/date';
import { messageFor } from '@/lib/errors';
import { AREA_LABELS, TYPE_LABELS, actionLabel } from '../labels';
import { useAudit } from '../queries';
import type { AuditFilters } from '../types';

const options = (labels: Record<string, string>, all: string) => [
  { value: '', label: all },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
];

interface Props {
  filters: AuditFilters;
  onChange: (filters: AuditFilters) => void;
}

/** UC23, RF45. */
export function AuditPage({ filters, onChange }: Props) {
  const audit = useAudit(filters);
  const page = filters.page ?? 1;
  const pages = audit.data ? Math.max(1, Math.ceil(audit.data.total / audit.data.pageSize)) : 1;

  return (
    <Page title="Auditoria">
      <Section title="Filtros">
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            id="filtro-tipo"
            label="Tipo"
            value={filters.type ?? ''}
            options={options(TYPE_LABELS, 'Todos')}
            onChange={(event) => {
              onChange({ type: event.target.value || undefined, area: filters.area });
            }}
          />
          <SelectField
            id="filtro-area"
            label="Área"
            value={filters.area ?? ''}
            options={options(AREA_LABELS, 'Todas')}
            onChange={(event) => {
              onChange({ type: filters.type, area: event.target.value || undefined });
            }}
          />
        </div>
      </Section>
      <Section title="Registros da auditoria">
        <QueryList
          label="Registros"
          query={audit}
          items={audit.data?.items}
          empty="Nenhum registro com estes filtros."
        >
          {(log) => (
            <span className="flex w-full flex-col gap-1 text-sm">
              <span>
                <strong>
                  {log.type === 'refusal' ? messageFor(log.action) : actionLabel(log.action)}
                </strong>{' '}
                · {AREA_LABELS[log.area]} · {TYPE_LABELS[log.type]}
              </span>
              <span className="text-muted-foreground">
                {formatDateTime(log.createdAt)} · {log.actorName ?? 'Sistema'}
              </span>
              {log.details !== null && (
                <details>
                  <summary>Detalhes</summary>
                  <pre className="overflow-x-auto text-xs">
                    {JSON.stringify(log.details, null, 2)}
                  </pre>
                </details>
              )}
            </span>
          )}
        </QueryList>
        <nav aria-label="Paginação" className="flex items-center gap-3 text-sm">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => {
              onChange({ ...filters, page: page - 1 });
            }}
          >
            Anterior
          </Button>
          <span>
            Página {page} de {pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pages}
            onClick={() => {
              onChange({ ...filters, page: page + 1 });
            }}
          >
            Próxima
          </Button>
        </nav>
      </Section>
    </Page>
  );
}
