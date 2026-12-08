import type { ImpactItem } from '@/components/shared/ImpactConfirm';
import { http } from '@/lib/http';
import type { InviteValues } from './schemas';
import type { Invitation, Role, SentInvitation, User } from './types';

export const fetchUsers = async (teamId?: string) =>
  (await http.get<User[]>('/users', { params: { teamId } })).data;

export const changeRole = (id: string, role: Role) => http.patch(`/users/${id}/role`, { role });

export const unblockUser = (id: string) => http.post(`/users/${id}/unblock`);

export const previewImpact = (id: string, action: 'block' | 'anonymize') => async () =>
  (await http.get<ImpactItem[]>(`/users/${id}/${action}-preview`)).data;

export const applyImpact = (id: string, action: 'block' | 'anonymize') => () =>
  http.post(`/users/${id}/${action}`);

export const fetchInvitations = async () => (await http.get<Invitation[]>('/invitations')).data;

export const invite = async ({ teamId, ...values }: InviteValues) =>
  (await http.post<SentInvitation>('/invitations', { ...values, teamId: teamId || undefined }))
    .data;

export const resendInvitation = async (id: string) =>
  (await http.post<SentInvitation>(`/invitations/${id}/resend`)).data;

export const cancelInvitation = (id: string) => http.post(`/invitations/${id}/cancel`);
