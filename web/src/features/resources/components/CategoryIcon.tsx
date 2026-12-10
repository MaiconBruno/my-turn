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
      className={cn('flex shrink-0 items-center justify-center', large ? 'w-40' : 'w-20')}
    >
      <CategoryArt category={category} />
    </span>
  );
}
