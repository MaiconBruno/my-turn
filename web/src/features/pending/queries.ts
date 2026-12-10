import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import {
  fetchPendingManagerRequests,
  fetchPendingReservations,
  fetchPendingTransfers,
  type PendingReservationParams,
} from './api';

export const pendingKeys = {
  all: ['pending'] as const,
  reservations: (params: PendingReservationParams) =>
    [...pendingKeys.all, 'reservations', params] as const,
  transfers: (teamId: string | undefined, page: number) =>
    [...pendingKeys.all, 'transfers', teamId ?? 'all', page] as const,
  managerRequests: (teamId: string | undefined, page: number) =>
    [...pendingKeys.all, 'managerRequests', teamId ?? 'all', page] as const,
};

const OPTIONS = { placeholderData: keepPreviousData, ...LIVE };

export const usePendingReservations = (params: PendingReservationParams) =>
  useQuery({
    queryKey: pendingKeys.reservations(params),
    queryFn: () => fetchPendingReservations(params),
    ...OPTIONS,
  });

export const usePendingTransfers = (teamId: string | undefined, page: number) =>
  useQuery({
    queryKey: pendingKeys.transfers(teamId, page),
    queryFn: () => fetchPendingTransfers({ teamId, page }),
    ...OPTIONS,
  });

export const usePendingManagerRequests = (teamId: string | undefined, page: number) =>
  useQuery({
    queryKey: pendingKeys.managerRequests(teamId, page),
    queryFn: () => fetchPendingManagerRequests({ teamId, page }),
    ...OPTIONS,
  });
