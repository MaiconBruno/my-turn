import { useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import { fetchPending } from './api';
import type { PendingType } from './types';

export const pendingKeys = {
  all: ['pending'] as const,
  list: (type?: PendingType, teamId?: string) =>
    [...pendingKeys.all, type ?? 'all', teamId ?? 'all'] as const,
};

export const usePending = (type?: PendingType, teamId?: string) =>
  useQuery({
    queryKey: pendingKeys.list(type, teamId),
    queryFn: () => fetchPending(type, teamId),
    ...LIVE,
  });
