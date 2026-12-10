import { Boxes, Hash, Info, MapPin, Users, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CATEGORY_LABELS } from '../schemas';
import type { Resource } from '../types';

function capacityText(capacity: number, seats: boolean) {
  const [one, many] = seats ? ['lugar', 'lugares'] : ['pessoa', 'pessoas'];
  const text = `${String(capacity)} ${capacity === 1 ? one : many}`;
  return seats ? text : `Até ${text}`;
}

/** O que a pessoa precisa saber do recurso antes de reservar: tipo, lugar, capacidade e descrição. */
export function ResourceSummary({ resource }: { resource: Resource }) {
  const facts = [
    resource.location && { icon: MapPin, text: resource.location },
    resource.capacity && {
      icon: Users,
      text: capacityText(resource.capacity, resource.occupancyMode === 'shared_seats'),
    },
    resource.model && { icon: Info, text: resource.model },
    resource.plate && { icon: Hash, text: `Placa ${resource.plate}` },
    resource.quantity && {
      icon: Boxes,
      text: `${String(resource.quantity)} ${resource.quantity === 1 ? 'unidade' : 'unidades'}`,
    },
  ].filter(Boolean) as { icon: LucideIcon; text: string }[];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{CATEGORY_LABELS[resource.category]}</Badge>
        {!resource.isActive && <Badge variant="outline">Inativo</Badge>}
      </div>
      {facts.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5">
              <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
              {text}
            </li>
          ))}
        </ul>
      )}
      {resource.description && (
        <p className="text-sm text-muted-foreground">{resource.description}</p>
      )}
    </div>
  );
}
