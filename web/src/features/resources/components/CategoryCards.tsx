import { Button } from '@/components/ui/button';
import { groupByCategory } from '../groups';
import type { Category, Resource } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  resources: Resource[];
  onSelect: (category: Category) => void;
  iconSize?: 'small' | 'large';
}

/** Um cartão por categoria que tem recurso, com a quantidade. */
export function CategoryCards({ resources, onSelect, iconSize = 'large' }: Props) {
  return (
    <ul aria-label="Categorias" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {groupByCategory(resources).map((group) => {
        const count = `${String(group.items.length)} ${group.items.length === 1 ? 'recurso' : 'recursos'}`;
        return (
          <li key={group.category}>
            <Button
              type="button"
              variant="outline"
              aria-label={`${group.label}: ${count}`}
              className="h-auto w-full flex-col gap-3 p-6 whitespace-normal"
              onClick={() => {
                onSelect(group.category);
              }}
            >
              <CategoryIcon category={group.category} size={iconSize} />
              <strong>{group.label}</strong>
              <span className="text-xs font-normal text-muted-foreground">{count}</span>
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
