import { Car, DoorOpen, Monitor, ToyBrick, type LucideIcon } from 'lucide-react';
import type { Category } from '../types';

const ICONS: Record<Category, LucideIcon> = {
  room: DoorOpen,
  workstation: Monitor,
  vehicle: Car,
  equipment: ToyBrick,
};

/** Ícone da categoria; é só reforço visual, o nome da categoria aparece em texto. */
export function CategoryIcon({ category }: { category: Category }) {
  const Icon = ICONS[category];
  return (
    <span
      aria-hidden="true"
      data-category={category}
      className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"
    >
      <Icon className="size-5" />
    </span>
  );
}
