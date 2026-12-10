import { Car, DoorOpen, Monitor, type LucideIcon } from 'lucide-react';
import type { Category } from '../types';
import { ToyBoxIcon } from './ToyBoxIcon';

const ICONS: Record<Exclude<Category, 'equipment'>, LucideIcon> = {
  room: DoorOpen,
  workstation: Monitor,
  vehicle: Car,
};

/** Ícone da categoria; é só reforço visual, o nome da categoria aparece em texto. */
export function CategoryIcon({ category }: { category: Category }) {
  // A caixa tem cor própria: sem o fundo dos ícones de linha.
  if (category === 'equipment') return <ToyBoxIcon className="size-12 shrink-0 -m-1" />;
  const Icon = ICONS[category];
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"
    >
      <Icon className="size-5" />
    </span>
  );
}
