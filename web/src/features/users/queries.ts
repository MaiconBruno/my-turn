import { useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import { fetchInvitations, fetchUsers } from './api';

export const userKeys = {
  all: ['users'] as const,
  list: (teamId?: string) => [...userKeys.all, teamId ?? 'all'] as const,
  invitations: ['invitations'] as const,
};

export const useUsers = (teamId?: string) =>
  useQuery({ queryKey: userKeys.list(teamId), queryFn: () => fetchUsers(teamId), ...LIVE });

export const useInvitations = () =>
  useQuery({ queryKey: userKeys.invitations, queryFn: fetchInvitations, ...LIVE });
