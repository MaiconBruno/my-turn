import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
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

  return (
    <Page title="Auditoria">
      <Section title="Filtros">
        <div className="grid gap-x-3 gap-y-7.5 sm:grid-cols-2">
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
          pagination={{
            page,
            data: audit.data,
            onPageChange: (next) => {
              onChange({ ...filters, page: next > 1 ? next : undefined });
            },
          }}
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
      </Section>
    </Page>
  );
}
