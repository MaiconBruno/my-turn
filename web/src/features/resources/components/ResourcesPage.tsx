import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { ImpactConfirm } from '@/components/shared/ImpactConfirm';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { useAction } from '@/lib/use-action';
import {
  createResource,
  deactivate,
  previewDeactivate,
  previewUpdate,
  reactivate,
  updateResource,
} from '../api';
import { resourceKeys, useResources } from '../queries';
import { CATEGORY_LABELS, type ResourceValues } from '../schemas';
import type { Category, Resource } from '../types';
import { ResourceForm } from './ResourceForm';

interface Props {
  category?: Category;
  onCategoryChange: (category?: Category) => void;
}

const details = (resource: Resource) =>
  [
    CATEGORY_LABELS[resource.category],
    resource.location,
    resource.capacity && `${String(resource.capacity)} lugar(es)`,
    resource.plate,
    resource.quantity && `${String(resource.quantity)} unidade(s)`,
    !resource.isActive && 'inativo',
  ]
    .filter(Boolean)
    .join(' · ');

/** UC10, UC11, UC30. */
export function ResourcesPage({ category, onCategoryChange }: Props) {
  const resources = useResources(category);
  const [editing, setEditing] = useState<Resource>();
  const [saving, setSaving] = useState<{ resource: Resource; values: ResourceValues }>();
  const [deactivating, setDeactivating] = useState<Resource>();
  const create = useAction(createResource, [resourceKeys.all]);
  const activate = useAction(reactivate, [resourceKeys.all]);

  return (
    <Page title="Recursos">
      <Section title={editing ? `Editar ${editing.name}` : 'Novo recurso'}>
        <ResourceForm
          key={editing?.id ?? 'novo'}
          resource={editing}
          pending={create.isPending}
          onChange={() => {
            // A confirmação aberta guarda os valores do envio: mudou o campo, confirme de novo.
            setSaving(undefined);
          }}
          onSubmit={(values, reset) => {
            if (editing) setSaving({ resource: editing, values });
            else create.mutate(values, { onSuccess: reset });
          }}
          onCancel={
            editing &&
            (() => {
              setEditing(undefined);
              setSaving(undefined);
            })
          }
        />
      </Section>
      {saving && (
        <ImpactConfirm
          key={JSON.stringify(saving.values)}
          title={`Salvar ${saving.resource.name}?`}
          description="Reservas futuras que ficarem inválidas serão canceladas."
          preview={previewUpdate(saving.resource.id, saving.values)}
          execute={async () => {
            await updateResource(saving.resource.id, saving.values)();
            setEditing(undefined);
          }}
          invalidates={[resourceKeys.all]}
          onClose={() => {
            setSaving(undefined);
          }}
        />
      )}
      {deactivating && (
        <ImpactConfirm
          key={deactivating.id}
          title={`Inativar ${deactivating.name}?`}
          description="As reservas futuras são canceladas; a que está em andamento segue até o fim."
          preview={previewDeactivate(deactivating.id)}
          execute={deactivate(deactivating.id)}
          invalidates={[resourceKeys.all]}
          onClose={() => {
            setDeactivating(undefined);
          }}
        />
      )}
      <SelectField
        id="filtro-categoria"
        label="Filtrar por categoria"
        value={category ?? ''}
        onChange={(event) => {
          onCategoryChange((event.target.value || undefined) as Category | undefined);
        }}
        options={[
          { value: '', label: 'Todas' },
          ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label })),
        ]}
      />
      <ErrorAlert errors={[create.error, activate.error]} />
      <QueryList
        label="Recursos"
        query={resources}
        items={resources.data}
        empty="Nenhum recurso. Cadastre o primeiro acima."
      >
        {(resource) => (
          <>
            <span className="flex flex-col text-sm">
              <strong>{resource.name}</strong>
              <span className="text-muted-foreground">{details(resource)}</span>
            </span>
            <span className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                aria-label={`Editar ${resource.name}`}
                onClick={() => {
                  setSaving(undefined);
                  setEditing(resource);
                }}
              >
                Editar
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`${resource.isActive ? 'Inativar' : 'Reativar'} ${resource.name}`}
                onClick={() => {
                  if (resource.isActive) setDeactivating(resource);
                  else activate.mutate(resource.id);
                }}
              >
                {resource.isActive ? 'Inativar' : 'Reativar'}
              </Button>
            </span>
          </>
        )}
      </QueryList>
    </Page>
  );
}
