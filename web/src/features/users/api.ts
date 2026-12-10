import type { ImpactItem } from '@/components/shared/ImpactConfirm';
import { http } from '@/lib/http';
import type { Paged } from '@/lib/pagination';
import type { InviteValues } from './schemas';
import type { Invitation, Role, SentInvitation, User, UserOption } from './types';

export const fetchUsers = async (teamId?: string, page?: number, name?: string) =>
  (await http.get<Paged<User>>('/users', { params: { teamId, page, name } })).data;

export const fetchUserOptions = async (teamId?: string) =>
  (await http.get<UserOption[]>('/users/options', { params: { teamId } })).data;

export const changeRole = (id: string, role: Role) => http.patch(`/users/${id}/role`, { role });

export const unblockUser = (id: string) => http.post(`/users/${id}/unblock`);

export const previewImpact = (id: string, action: 'block' | 'anonymize') => async () =>
  (await http.get<ImpactItem[]>(`/users/${id}/${action}-preview`)).data;

export const applyImpact = (id: string, action: 'block' | 'anonymize') => () =>
  http.post(`/users/${id}/${action}`);

export const fetchInvitations = async (page?: number) =>
  (await http.get<Paged<Invitation>>('/invitations', { params: { page } })).data;

export const invite = async ({ teamId, ...values }: InviteValues) =>
  (await http.post<SentInvitation>('/invitations', { ...values, teamId: teamId || undefined }))
    .data;

export const resendInvitation = async (id: string) =>
  (await http.post<SentInvitation>(`/invitations/${id}/resend`)).data;

export const cancelInvitation = (id: string) => http.post(`/invitations/${id}/cancel`);
