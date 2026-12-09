import type { ImpactItem } from '@/components/shared/ImpactConfirm';
import { http } from '@/lib/http';
import type { CategoryRule, Opening, Settings } from './types';

export const fetchSettings = async () => (await http.get<Settings>('/settings')).data;

export const previewHours = (days: Opening[]) => async () =>
  (await http.post<ImpactItem[]>('/settings/business-hours/preview', { days })).data;

export const saveHours = (days: Opening[]) => () =>
  http.put('/settings/business-hours', { days, confirmImpact: true });

export const saveRules = (rules: CategoryRule[]) => http.put('/settings/category-rules', { rules });
