import type { ImpactItem } from '@/components/shared/ImpactConfirm';
import { http } from '@/lib/http';
import { toPayload, type ResourceValues } from './schemas';
import type { Category, Resource } from './types';

export const fetchResources = async (category?: Category) =>
  (await http.get<Resource[]>('/resources', { params: { category } })).data;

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
