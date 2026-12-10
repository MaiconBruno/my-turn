import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import { fetchAudit } from './api';
import type { AuditFilters } from './types';

export const auditKeys = {
  list: (filters: AuditFilters) => ['audit', filters] as const,
};

export const useAudit = (filters: AuditFilters) =>
  useQuery({
    queryKey: auditKeys.list(filters),
    queryFn: () => fetchAudit(filters),
    placeholderData: keepPreviousData,
    ...LIVE,
  });
