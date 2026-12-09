export interface AuditFilters {
  type?: string;
  area?: string;
  page?: number;
}

export interface AuditPage {
  items: {
    id: string;
    type: string;
    area: string;
    action: string;
    actorName: string | null;
    details: unknown;
    createdAt: string;
  }[];
  total: number;
  page: number;
  pageSize: number;
}
