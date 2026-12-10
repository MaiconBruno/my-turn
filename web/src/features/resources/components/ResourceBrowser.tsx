import type { ReactNode } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Loading } from '@/components/shared/Loading';
import { QueryList } from '@/components/shared/QueryList';
import { useResourceOptions, useResources } from '../queries';
import type { Category, Resource } from '../types';
import { CategoryCards } from './CategoryCards';
import { CategoryHeader } from './CategoryHeader';

export interface CategoryProps {
  category?: Category;
  onCategoryChange: (category?: Category) => void;
  page: number;
  onPageChange: (page: number) => void;
}

interface Props extends CategoryProps {
  empty: string;
  children: (resource: Resource) => ReactNode;
}

/** UC13, RF21: primeiro os cartões de categoria; dentro de uma, os recursos dela em grade. */
export function ResourceBrowser({
  category,
  onCategoryChange,
  page,
  onPageChange,
  empty,
  children,
}: Props) {
  const all = useResourceOptions();
  const resources = useResources(category, page);

  if (!category) {
    if (all.error) return <ErrorAlert errors={[all.error]} />;
    if (!all.data) return <Loading />;
    if (all.data.length === 0) return <p className="text-muted-foreground">{empty}</p>;
    return <CategoryCards resources={all.data} onSelect={onCategoryChange} iconSize="small" />;
  }
  return (
    <>
      <CategoryHeader category={category} />
      <QueryList
        label="Recursos"
        query={resources}
        items={resources.data?.items}
        empty={empty}
        pagination={{ page, data: resources.data, onPageChange }}
        grid
      >
        {children}
      </QueryList>
    </>
  );
}
