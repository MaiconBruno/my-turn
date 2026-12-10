import { cn } from 'cn';
import type { ReactNode } from 'react';
import { BentoCard, BENTO_GRID_GAP } from '@/components/shared/bento/BentoCard';
import { ResourceSummary } from '@/features/resources/components/ResourceSummary';
import type { Resource } from '@/features/resources/types';

/** Calendário grande, na largura do cartão. */
export const BOOKING_CALENDAR_CLASS =
  'w-full! p-0 [--cell-size:--spacing(8.5)] sm:[--cell-size:--spacing(10)] [&_td]:aspect-auto [&_td_button]:aspect-auto [&_td_button]:h-(--cell-size)';

interface Props {
  resource: Resource;
  /** Calendário e período, no cartão "Escolher data". */
  picker: ReactNode;
  title: string;
  children: ReactNode;
}

/** Moldura única da reserva (ADR 0020): recurso e data à esquerda; a reserva à direita. */
export function BookingLayout({ resource, picker, title, children }: Props) {
  return (
    <div className={cn('grid grid-cols-1 lg:grid-cols-[40fr_60fr]', BENTO_GRID_GAP)}>
      <div className={cn('flex flex-col', BENTO_GRID_GAP)}>
        <BentoCard title="Recurso">
          <strong>{resource.name}</strong>
          <ResourceSummary resource={resource} />
        </BentoCard>
        <BentoCard title="Escolher data" className="flex-1">
          {picker}
        </BentoCard>
      </div>
      <BentoCard title={title} centerTitle>
        <div className="flex flex-1 flex-col justify-center">{children}</div>
      </BentoCard>
    </div>
  );
}
