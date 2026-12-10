import { http } from '@/lib/http';
import type { Paged } from '@/lib/pagination';
import type { ReservationFilterValues } from './filters';
import type {
  Occupancy,
  NewReservation,
  Person,
  Reservation,
  ReservationChange,
  ResourceAgenda,
  Scope,
  Status,
} from './types';

export const fetchAgenda = async (resourceId: string, from: string, to: string) =>
  (await http.get<ResourceAgenda>(`/resources/${resourceId}/agenda`, { params: { from, to } }))
    .data;

export type ListParams = ReservationFilterValues & { scope: Scope; page: number };

export const fetchMine = async (
  params: Omit<ListParams, 'status'> & { status?: string },
): Promise<Paged<Reservation>> =>
  (await http.get<Paged<Reservation>>('/reservations/mine', { params })).data;

export const fetchTeamReservations = async (params: ListParams & { teamId?: string }) =>
  (await http.get<Paged<Reservation>>('/reservations/team', { params })).data;

export const fetchReservation = async (id: string) =>
  (await http.get<Reservation>(`/reservations/${id}`)).data;

export const fetchOccupancy = async (resourceId: string, date: string) =>
  (await http.get<Occupancy>(`/resources/${resourceId}/occupancy`, { params: { date } })).data;

export const searchPeople = async (q: string) =>
  (await http.get<Person[]>('/reservations/people', { params: { q } })).data;

export const createReservation = async (input: NewReservation) =>
  (await http.post<{ id: string; status: Status }>('/reservations', input)).data;

export const updateReservation = (id: string) => (input: ReservationChange) =>
  http.patch(`/reservations/${id}`, input);

export const cancelReservation = (id: string) => (reason: string) =>
  http.post(`/reservations/${id}/cancel`, reason ? { reason } : {});

export const setParticipants =
  (id: string) => (input: { participantIds: string[]; version: number }) =>
    http.put(`/reservations/${id}/participants`, input);

export const leaveReservation = (id: string) => () => http.post(`/reservations/${id}/leave`);
