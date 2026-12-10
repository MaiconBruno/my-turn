import type { Paged } from '@/lib/pagination';

export interface AuditFilters {
  type?: string;
  area?: string;
  page?: number;
}

export type AuditPage = Paged<{
  id: string;
  type: string;
  area: string;
  action: string;
  actorName: string | null;
  details: unknown;
  createdAt: string;
}>;
