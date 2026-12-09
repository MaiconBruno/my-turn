import { http } from '@/lib/http';
import type { Notification, NotificationSummary } from './types';

export const fetchNotifications = async (limit?: number) =>
  (await http.get<Notification[]>('/notifications', { params: { limit } })).data;

export const fetchSummary = async () =>
  (await http.get<NotificationSummary>('/notifications/summary')).data;

export const markRead = (id: string) => http.post(`/notifications/${id}/read`);

export const markAllRead = () => http.post('/notifications/read-all');
