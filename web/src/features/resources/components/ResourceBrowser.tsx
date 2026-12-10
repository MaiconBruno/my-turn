import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { QueryList } from '@/components/shared/QueryList';
import type { Category, Resource } from '../types';
import { CategoryCards } from './CategoryCards';
import { CategoryHeader } from './CategoryHeader';

export interface CategoryProps {
  category?: Category;
  onCategoryChange: (category?: Category) => void;
}

interface Props extends CategoryProps {
  query: UseQueryResult;
  resources: Resource[] | undefined;
  empty: string;
  children: (resource: Resource) => ReactNode;
}

/** UC13, RF21: primeiro os cartões de categoria; dentro de uma, os recursos dela em grade. */
export function ResourceBrowser({
  category,
  onCategoryChange,
  query,
  resources,
  empty,
  children,
}: Props) {
  if (!category && !query.error && resources?.length) {
    return <CategoryCards resources={resources} onSelect={onCategoryChange} />;
  }
  return (
    <>
      {category && <CategoryHeader category={category} />}
      <QueryList label="Recursos" query={query} items={resources} empty={empty} grid>
        {children}
      </QueryList>
    </>
  );
}
