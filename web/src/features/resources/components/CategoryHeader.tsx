import { CATEGORY_GROUP_LABELS } from '../groups';
import type { Category } from '../types';

/** Nome da categoria aberta. */
export function CategoryHeader({ category }: { category: Category }) {
  return <h3 className="font-semibold">{CATEGORY_GROUP_LABELS[category]}</h3>;
}
