import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { resourceDetails } from '../details';
import { groupByCategory } from '../groups';
import { CATEGORY_LABELS } from '../schemas';
import type { Resource } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  resources: Resource[];
  value?: string;
  onChange: (resourceId: string) => void;
}

/** Escolha de um recurso em cartões; o escolhido fica marcado (`aria-pressed`). */
export function ResourcePicker({ resources, value, onChange }: Props) {
  const groups = groupByCategory(resources);
  return (
    <div role="group" aria-label="Recurso" className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.category} className="flex flex-col gap-3">
          {/* Com uma categoria só, quem diz o nome dela é o cabeçalho da tela. */}
          {groups.length > 1 && (
            <h3 className="text-sm font-semibold text-muted-foreground">{group.label}</h3>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((resource) => (
              <Button
                key={resource.id}
                type="button"
                variant="outline"
                aria-label={`${resource.name} (${CATEGORY_LABELS[resource.category]})`}
                aria-pressed={resource.id === value}
                className={cn(
                  'h-auto justify-start gap-3 p-3 text-left whitespace-normal',
                  resource.id === value && 'border-primary bg-primary/10 ring-1 ring-primary',
                )}
                onClick={() => {
                  onChange(resource.id);
                }}
              >
                <CategoryIcon category={resource.category} />
                <span className="flex min-w-0 flex-col">
                  <strong>{resource.name}</strong>
                  <span className="text-xs font-normal text-muted-foreground">
                    {resourceDetails(resource)}
                  </span>
                </span>
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
