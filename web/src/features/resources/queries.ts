import { useQuery } from '@tanstack/react-query';
import { fetchResources } from './api';
import type { Category } from './types';

export const resourceKeys = {
  all: ['resources'] as const,
  list: (category?: Category) => [...resourceKeys.all, category ?? 'all'] as const,
};

export const useResources = (category?: Category) =>
  useQuery({ queryKey: resourceKeys.list(category), queryFn: () => fetchResources(category) });
