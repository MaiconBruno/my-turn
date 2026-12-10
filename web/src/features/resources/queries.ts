import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchResourceOptions, fetchResources } from './api';
import type { Category } from './types';

export const resourceKeys = {
  all: ['resources'] as const,
  list: (category?: Category, page = 1) =>
    [...resourceKeys.all, 'list', category ?? 'all', page] as const,
  options: ['resources', 'options'] as const,
};

export const useResources = (category: Category | undefined, page: number) =>
  useQuery({
    queryKey: resourceKeys.list(category, page),
    queryFn: () => fetchResources(category, page),
    placeholderData: keepPreviousData,
    enabled: !!category,
  });

export const useResourceOptions = () =>
  useQuery({ queryKey: resourceKeys.options, queryFn: fetchResourceOptions });
