import { http } from '@/lib/http';
import type { Team } from './types';

export const fetchTeams = async () => (await http.get<Team[]>('/teams')).data;

export const createTeam = (input: { name: string; managerIds: string[] }) =>
  http.post('/teams', input);

export const renameTeam = (id: string, name: string) => http.patch(`/teams/${id}`, { name });

export const setManagers = (id: string, managerIds: string[]) =>
  http.put(`/teams/${id}/managers`, { managerIds });

export const addMember = (id: string, userId: string) =>
  http.post(`/teams/${id}/members`, { userId });

export const removeMember = (id: string, userId: string) =>
  http.post(`/teams/${id}/members/${userId}/remove`);
