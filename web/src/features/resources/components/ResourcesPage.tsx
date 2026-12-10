import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { ImpactConfirm } from '@/components/shared/ImpactConfirm';
import { Page, Section } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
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
import type { ResourceValues } from '../schemas';
import type { Resource } from '../types';
import { ResourceCard } from './ResourceCard';
import { ResourceBrowser, type CategoryProps } from './ResourceBrowser';
import { ResourceForm } from './ResourceForm';

/** UC10, UC11, UC30. */
export function ResourcesPage({ category, onCategoryChange }: CategoryProps) {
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
      <Section title="Recursos cadastrados">
        <ErrorAlert errors={[create.error, activate.error]} />
        {category && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              onCategoryChange(undefined);
            }}
          >
            ‹ Voltar às categorias
          </Button>
        )}
        <ResourceBrowser
          category={category}
          onCategoryChange={onCategoryChange}
          query={resources}
          resources={resources.data}
          empty="Nenhum recurso. Cadastre o primeiro acima."
        >
          {(resource) => (
            <>
              <ResourceCard resource={resource} />
              <span className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link
                    to="/recursos/$id"
                    params={{ id: resource.id }}
                    aria-label={`Ver agenda de ${resource.name}`}
                  >
                    Agenda
                  </Link>
                </Button>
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
        </ResourceBrowser>
      </Section>
    </Page>
  );
}
