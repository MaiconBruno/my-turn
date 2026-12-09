import { Link } from '@tanstack/react-router';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { Button } from '@/components/ui/button';
import { resourceDetails } from '../details';
import { useResources } from '../queries';
import { CategoryFilter, type CategoryFilterProps } from './CategoryFilter';

/** UC13: lista de recursos com filtro por categoria; cada um leva à sua agenda. */
export function CatalogPage(props: CategoryFilterProps) {
  const resources = useResources(props.category);
  return (
    <Page title="Recursos">
      <Section title="Catálogo">
        <CategoryFilter {...props} />
        <QueryList
          label="Recursos"
          query={resources}
          items={resources.data}
          empty="Nenhum recurso disponível."
        >
          {(resource) => (
            <>
              <span className="flex flex-col text-sm">
                <strong>{resource.name}</strong>
                <span className="text-muted-foreground">{resourceDetails(resource)}</span>
                {resource.description && <span>{resource.description}</span>}
              </span>
              <Button asChild variant="outline" size="sm">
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
        </QueryList>
      </Section>
    </Page>
  );
}
