import { useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import { fetchPending } from './api';
import type { PendingType } from './types';

export const pendingKeys = {
  all: ['pending'] as const,
  list: (type?: PendingType) => [...pendingKeys.all, type ?? 'all'] as const,
};

export const usePending = (type?: PendingType) =>
  useQuery({ queryKey: pendingKeys.list(type), queryFn: () => fetchPending(type), ...LIVE });
