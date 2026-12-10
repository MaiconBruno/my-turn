import type { ReservationFilterValues } from '@/features/reservations/filters';
import { http } from '@/lib/http';
import type { Paged } from '@/lib/pagination';
import type {
  PendingManagerRequest,
  PendingReservation,
  PendingTransfer,
  PendingType,
} from './types';

type Params = { teamId?: string; page: number };

export type PendingReservationParams = Params & Omit<ReservationFilterValues, 'status'>;

const get = async <Item>(path: string, params: Params) =>
  (await http.get<Paged<Item>>(`/pending/${path}`, { params })).data;

export const fetchPendingReservations = (params: PendingReservationParams) =>
  get<PendingReservation>('reservations', params);

export const fetchPendingTransfers = (params: Params) => get<PendingTransfer>('transfers', params);

export const fetchPendingManagerRequests = (params: Params) =>
  get<PendingManagerRequest>('manager-requests', params);

const ROUTES: Record<PendingType, { base: string; accept: string }> = {
  reservations: { base: '/reservations', accept: 'approve' },
  transfers: { base: '/team-transfers', accept: 'accept' },
  managerRequests: { base: '/team-manager-requests', accept: 'accept' },
};

export const acceptPending = (type: PendingType, id: string) =>
  http.post(`${ROUTES[type].base}/${id}/${ROUTES[type].accept}`);

export const refusePending = (type: PendingType, id: string, reason: string) =>
  http.post(`${ROUTES[type].base}/${id}/refuse`, { reason: reason || undefined });
