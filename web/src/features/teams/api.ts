import { http } from '@/lib/http';
import type { Paged } from '@/lib/pagination';
import type {
  Named,
  Person,
  SentManagerRequest,
  SentTransfer,
  TeamSummary,
  TransferCandidate,
} from './types';

export const fetchTeams = async (page?: number) =>
  (await http.get<Paged<TeamSummary>>('/teams', { params: { page } })).data;

export const fetchTeamOptions = async () => (await http.get<Named[]>('/teams/options')).data;

export const fetchTeam = async (id: string) => (await http.get<TeamSummary>(`/teams/${id}`)).data;

export type PeopleKind = 'managers' | 'members';

export const fetchTeamPeople = async (id: string, kind: PeopleKind, page: number) =>
  (await http.get<Paged<Person>>(`/teams/${id}/${kind}`, { params: { page } })).data;

export const fetchTeamDirectory = async () => (await http.get<Named[]>('/teams/directory')).data;

export const fetchSentTransfers = async (page?: number) =>
  (await http.get<Paged<SentTransfer>>('/team-transfers', { params: { page } })).data;

export const fetchTransferCandidates = async () =>
  (await http.get<TransferCandidate[]>('/team-transfers/candidates')).data;

export const requestTransfer = (input: { userId: string; toTeamId: string }) =>
  http.post('/team-transfers', input);

export const cancelTransfer = (id: string) => http.post(`/team-transfers/${id}/cancel`);

export const fetchSentManagerRequests = async (page?: number) =>
  (await http.get<Paged<SentManagerRequest>>('/team-manager-requests', { params: { page } })).data;

export const fetchManagerCandidates = async () =>
  (await http.get<Named[]>('/team-manager-requests/candidates')).data;

export const sendManagerRequest = (input: {
  teamId: string;
  toManagerId: string;
  type: 'handover' | 'join';
}) => http.post('/team-manager-requests', input);

export const createTeam = (input: { name: string; managerIds?: string[] }) =>
  http.post('/teams', input);

export const renameTeam = (id: string, name: string) => http.patch(`/teams/${id}`, { name });

export const setManagers = (id: string, managerIds: string[]) =>
  http.put(`/teams/${id}/managers`, { managerIds });

export const addMember = (id: string, userId: string) =>
  http.post(`/teams/${id}/members`, { userId });

export const removeMember = (id: string, userId: string) =>
  http.post(`/teams/${id}/members/${userId}/remove`);
