import { http } from '@/lib/http';
import type { AuditFilters, AuditPage } from './types';

export const fetchAudit = async (filters: AuditFilters) =>
  (await http.get<AuditPage>('/audit', { params: filters })).data;
