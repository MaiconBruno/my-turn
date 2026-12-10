import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { notificationKeys } from '@/features/notifications/queries';
import { LIVE } from '@/lib/query';
import {
  fetchAgenda,
  fetchMine,
  fetchOccupancy,
  fetchReservation,
  fetchTeamReservations,
  leaveReservation,
  searchPeople,
} from './api';

type MineParams = Parameters<typeof fetchMine>[0];
type TeamParams = Parameters<typeof fetchTeamReservations>[0];

// Todas começam por `reservations`: invalidar `all` atualiza agenda, listas e detalhe.
export const reservationKeys = {
  all: ['reservations'] as const,
  agenda: (resourceId: string, from: string, to: string) =>
    ['reservations', 'agenda', resourceId, from, to] as const,
  occupancy: (resourceId: string, date: string) =>
    ['reservations', 'occupancy', resourceId, date] as const,
  mine: (params: MineParams) => ['reservations', 'mine', params] as const,
  team: (params: TeamParams) => ['reservations', 'team', params] as const,
  detail: (id: string) => ['reservations', 'detail', id] as const,
  people: (q: string) => ['reservations', 'people', q] as const,
};

/** O que uma escrita de reserva muda. */
export const RESERVATION_WRITES = [reservationKeys.all, notificationKeys.all];

export const useAgenda = (resourceId: string, from: string, to: string) =>
  useQuery({
    queryKey: reservationKeys.agenda(resourceId, from, to),
    queryFn: () => fetchAgenda(resourceId, from, to),
    // Trocar de dia ou de visão não esvazia a tela; de outro recurso, nada é aproveitado.
    placeholderData: (previous, query) =>
      query?.queryKey[2] === resourceId ? previous : undefined,
    ...LIVE,
  });

export const useOccupancy = (resourceId: string, date: string) =>
  useQuery({
    queryKey: reservationKeys.occupancy(resourceId, date),
    queryFn: () => fetchOccupancy(resourceId, date),
    ...LIVE,
  });

export const useMine = (params: MineParams) =>
  useQuery({
    queryKey: reservationKeys.mine(params),
    queryFn: () => fetchMine(params),
    placeholderData: keepPreviousData,
    ...LIVE,
  });

export const useTeamReservations = (params: TeamParams) =>
  useQuery({
    queryKey: reservationKeys.team(params),
    queryFn: () => fetchTeamReservations(params),
    placeholderData: keepPreviousData,
    ...LIVE,
  });

export const useReservation = (id: string) =>
  useQuery({
    queryKey: reservationKeys.detail(id),
    queryFn: () => fetchReservation(id),
    ...LIVE,
  });

export const usePeople = (q: string, enabled: boolean) =>
  useQuery({ queryKey: reservationKeys.people(q), queryFn: () => searchPeople(q), enabled });

/** Quem sai deixa de ver a reserva: volta para a lista antes de atualizar o que mudou. */
export function useLeave(id: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: leaveReservation(id),
    onSuccess: async () => {
      await navigate({ to: '/reservas' });
      queryClient.removeQueries({ queryKey: reservationKeys.detail(id) });
      await Promise.all(
        RESERVATION_WRITES.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
    },
  });
}
