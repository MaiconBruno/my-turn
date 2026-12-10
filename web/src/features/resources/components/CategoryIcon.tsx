import { cn } from '@/lib/utils';
import type { Category } from '../types';
import { CategoryArt } from './CategoryArt';

/**
 * Miniatura em 3D da categoria, nos cartões e nas listas; é só reforço visual, o nome da
 * categoria aparece em texto.
 */
const WIDTHS = { small: 'w-10', medium: 'w-20', large: 'w-40' };

export function CategoryIcon({
  category,
  size = 'medium',
}: {
  category: Category;
  size?: keyof typeof WIDTHS;
}) {
  return (
    <span aria-hidden="true" className={cn('block aspect-[11/10] shrink-0', WIDTHS[size])}>
      <CategoryArt category={category} className="size-full" />
    </span>
  );
}
