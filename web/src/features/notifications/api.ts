import { http } from '@/lib/http';
import type { Paged } from '@/lib/pagination';
import type { Notification, NotificationSummary } from './types';

export const fetchNotifications = async (page?: number) =>
  (await http.get<Paged<Notification>>('/notifications', { params: { page } })).data;

export const fetchSummary = async () =>
  (await http.get<NotificationSummary>('/notifications/summary')).data;

export const markRead = (id: string) => http.post(`/notifications/${id}/read`);

export const markAllRead = () => http.post('/notifications/read-all');
