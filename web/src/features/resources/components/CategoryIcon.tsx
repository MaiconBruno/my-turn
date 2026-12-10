import { Car, DoorOpen, Monitor, ToyBrick, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Category } from '../types';

const ICONS: Record<Category, LucideIcon> = {
  room: DoorOpen,
  workstation: Monitor,
  vehicle: Car,
  equipment: ToyBrick,
};

/** Ícone da categoria; é só reforço visual, o nome da categoria aparece em texto. */
export function CategoryIcon({ category, large }: { category: Category; large?: boolean }) {
  const Icon = ICONS[category];
  return (
    <span
      aria-hidden="true"
      data-category={category}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary',
        large ? 'size-20' : 'size-10',
      )}
    >
      <Icon className={large ? 'size-10' : 'size-5'} />
    </span>
  );
}
