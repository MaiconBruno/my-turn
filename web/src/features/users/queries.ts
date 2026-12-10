import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import { fetchInvitations, fetchUserOptions, fetchUsers } from './api';

export const userKeys = {
  all: ['users'] as const,
  list: (teamId?: string, page = 1, name = '') =>
    [...userKeys.all, 'list', teamId ?? 'all', page, name] as const,
  options: (teamId?: string) => [...userKeys.all, 'options', teamId ?? 'all'] as const,
  invitations: ['invitations'] as const,
};

export const useUsers = (teamId?: string, page = 1, name?: string) =>
  useQuery({
    queryKey: userKeys.list(teamId, page, name),
    queryFn: () => fetchUsers(teamId, page, name),
    placeholderData: keepPreviousData,
    ...LIVE,
  });

export const useUserOptions = (teamId?: string) =>
  useQuery({
    queryKey: userKeys.options(teamId),
    queryFn: () => fetchUserOptions(teamId),
    ...LIVE,
  });

export const useInvitations = (page = 1) =>
  useQuery({
    queryKey: [...userKeys.invitations, page],
    queryFn: () => fetchInvitations(page),
    placeholderData: keepPreviousData,
    ...LIVE,
  });
