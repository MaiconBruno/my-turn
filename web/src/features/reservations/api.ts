import { http } from '@/lib/http';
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

export const fetchMine = async (scope: Scope) =>
  (await http.get<Reservation[]>('/reservations/mine', { params: { scope } })).data;

export const fetchTeamReservations = async (scope: Scope, teamId?: string) =>
  (await http.get<Reservation[]>('/reservations/team', { params: { scope, teamId } })).data;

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
