import type { ImpactItem } from '@/components/shared/ImpactConfirm';
import { http } from '@/lib/http';
import type { Paged } from '@/lib/pagination';
import { toPayload, type ResourceValues } from './schemas';
import type { Category, Resource } from './types';

export const fetchResources = async (category?: Category, page?: number) =>
  (await http.get<Paged<Resource>>('/resources', { params: { category, page } })).data;

export const fetchResourceOptions = async () =>
  (await http.get<Resource[]>('/resources/options')).data;

export const createResource = (values: ResourceValues) =>
  http.post('/resources', { category: values.category, ...toPayload(values) });

export const previewUpdate = (id: string, values: ResourceValues) => async () =>
  (await http.post<ImpactItem[]>(`/resources/${id}/update-preview`, toPayload(values))).data;

export const updateResource = (id: string, values: ResourceValues) => () =>
  http.patch(`/resources/${id}`, { ...toPayload(values), confirmImpact: true });

export const previewDeactivate = (id: string) => async () =>
  (await http.get<ImpactItem[]>(`/resources/${id}/deactivate-preview`)).data;

export const deactivate = (id: string) => () => http.post(`/resources/${id}/deactivate`);

export const reactivate = (id: string) => http.post(`/resources/${id}/reactivate`);
