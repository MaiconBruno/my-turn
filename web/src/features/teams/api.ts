import { http } from '@/lib/http';
import type { Named, SentManagerRequest, SentTransfer, Team, TransferCandidate } from './types';

export const fetchTeams = async () => (await http.get<Team[]>('/teams')).data;

export const fetchTeamDirectory = async () => (await http.get<Named[]>('/teams/directory')).data;

export const fetchSentTransfers = async () =>
  (await http.get<SentTransfer[]>('/team-transfers')).data;

export const fetchTransferCandidates = async () =>
  (await http.get<TransferCandidate[]>('/team-transfers/candidates')).data;

export const requestTransfer = (input: { userId: string; toTeamId: string }) =>
  http.post('/team-transfers', input);

export const cancelTransfer = (id: string) => http.post(`/team-transfers/${id}/cancel`);

export const fetchSentManagerRequests = async () =>
  (await http.get<SentManagerRequest[]>('/team-manager-requests')).data;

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
