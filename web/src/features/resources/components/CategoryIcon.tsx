import { cn } from '@/lib/utils';
import type { Category } from '../types';
import { CategoryArt } from './CategoryArt';

/**
 * Miniatura em 3D da categoria, nos cartões e nas listas; é só reforço visual, o nome da
 * categoria aparece em texto.
 */
export function CategoryIcon({ category, large }: { category: Category; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn('block aspect-[11/10] shrink-0', large ? 'w-40' : 'w-20')}
    >
      <CategoryArt category={category} className="size-full" />
    </span>
  );
}
