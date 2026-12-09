import { SelectField } from '@/components/shared/SelectField';
import { CATEGORY_LABELS } from '../schemas';
import type { Category } from '../types';

export interface CategoryFilterProps {
  category?: Category;
  onCategoryChange: (category?: Category) => void;
}

export function CategoryFilter({ category, onCategoryChange }: CategoryFilterProps) {
  return (
    <SelectField
      id="filtro-categoria"
      label="Filtrar por categoria"
      value={category ?? ''}
      onChange={(event) => {
        onCategoryChange((event.target.value || undefined) as Category | undefined);
      }}
      options={[
        { value: '', label: 'Todas' },
        ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label })),
      ]}
    />
  );
}
