import { Link } from '@tanstack/react-router';
import { Page, Section } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { useResources } from '../queries';
import { ResourceCard } from './ResourceCard';
import { ResourceBrowser, type CategoryProps } from './ResourceBrowser';

/** UC13: categorias, depois os recursos da categoria; cada um leva à sua agenda. */
export function CatalogPage(props: CategoryProps) {
  const resources = useResources(props.category);
  return (
    <Page title="Recursos">
      <Section title="Catálogo">
        {props.category && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              props.onCategoryChange(undefined);
            }}
          >
            ‹ Voltar às categorias
          </Button>
        )}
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
