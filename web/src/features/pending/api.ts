import { http } from '@/lib/http';
import type { Pending, PendingType } from './types';

export const fetchPending = async (type?: PendingType, teamId?: string) =>
  (await http.get<Pending>('/pending', { params: { type, teamId } })).data;

const ROUTES: Record<PendingType, { base: string; accept: string }> = {
  reservations: { base: '/reservations', accept: 'approve' },
  transfers: { base: '/team-transfers', accept: 'accept' },
  managerRequests: { base: '/team-manager-requests', accept: 'accept' },
};

export const acceptPending = (type: PendingType, id: string) =>
  http.post(`${ROUTES[type].base}/${id}/${ROUTES[type].accept}`);

export const refusePending = (type: PendingType, id: string, reason: string) =>
  http.post(`${ROUTES[type].base}/${id}/refuse`, { reason: reason || undefined });
