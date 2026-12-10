import { Link } from '@tanstack/react-router';
import { Page, Section } from '@/components/shared/Page';
import { Steps } from '@/components/shared/Steps';
import { Button } from '@/components/ui/button';
import { useResources } from '../queries';
import { ResourceCard } from './ResourceCard';
import { ResourceBrowser, type CategoryProps } from './ResourceBrowser';

/** UC13: categorias, depois os recursos da categoria; cada um leva à sua agenda (FE-23). */
export function CatalogPage(props: CategoryProps) {
  const resources = useResources(props.category);
  return (
    <Page title="Recursos">
      <Steps
        current={props.category ? 2 : 1}
        back={
          props.category
            ? {
                label: 'Voltar às categorias',
                onClick: () => {
                  props.onCategoryChange(undefined);
                },
              }
            : undefined
        }
      />
      <Section title="Catálogo">
        <ResourceBrowser
          {...props}
          query={resources}
          resources={resources.data}
          empty="Nenhum recurso disponível."
        >
          {(resource) => (
            <>
              <ResourceCard resource={resource} />
              <Button asChild variant="outline" size="sm" className="self-start">
                <Link
                  to="/recursos/$id"
                  params={{ id: resource.id }}
                  aria-label={`Ver agenda de ${resource.name}`}
                >
                  Ver agenda
                </Link>
              </Button>
            </>
          )}
        </ResourceBrowser>
      </Section>
    </Page>
  );
}
