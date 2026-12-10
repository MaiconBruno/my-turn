import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import {
  fetchManagerCandidates,
  fetchSentManagerRequests,
  fetchSentTransfers,
  fetchTeam,
  fetchTeamDirectory,
  fetchTeamOptions,
  fetchTeamPeople,
  fetchTeams,
  fetchTransferCandidates,
  type PeopleKind,
} from './api';

// Todas começam por `teams`: invalidar `all` atualiza o conjunto.
export const teamKeys = {
  all: ['teams'] as const,
  list: (page: number) => ['teams', 'list', page] as const,
  options: ['teams', 'options'] as const,
  detail: (id: string) => ['teams', 'detail', id] as const,
  people: (id: string, kind: PeopleKind, page: number) =>
    ['teams', 'people', id, kind, page] as const,
  directory: ['teams', 'directory'] as const,
  transfers: ['teams', 'transfers'] as const,
  transferCandidates: ['teams', 'transfers', 'candidates'] as const,
  managerRequests: ['teams', 'manager-requests'] as const,
  managerCandidates: ['teams', 'manager-requests', 'candidates'] as const,
};

export const useTeams = (page = 1) =>
  useQuery({
    queryKey: teamKeys.list(page),
    queryFn: () => fetchTeams(page),
    placeholderData: keepPreviousData,
    ...LIVE,
  });

/** Só administrador e gerente: para o colaborador a API responde 403 e audita a recusa. */
export const useTeamOptions = (enabled = true) =>
  useQuery({ queryKey: teamKeys.options, queryFn: fetchTeamOptions, enabled, ...LIVE });

export const useTeam = (id?: string) =>
  useQuery({
    queryKey: teamKeys.detail(id ?? ''),
    queryFn: () => fetchTeam(id ?? ''),
    enabled: !!id,
    ...LIVE,
  });

export const useTeamPeople = (id: string, kind: PeopleKind, page: number) =>
  useQuery({
    queryKey: teamKeys.people(id, kind, page),
    queryFn: () => fetchTeamPeople(id, kind, page),
    placeholderData: keepPreviousData,
    ...LIVE,
  });

export const useTeamDirectory = () =>
  useQuery({ queryKey: teamKeys.directory, queryFn: fetchTeamDirectory, ...LIVE });

export const useSentTransfers = (page = 1) =>
  useQuery({
    queryKey: [...teamKeys.transfers, 'sent', page],
    queryFn: () => fetchSentTransfers(page),
    placeholderData: keepPreviousData,
    ...LIVE,
  });

export const useTransferCandidates = () =>
  useQuery({ queryKey: teamKeys.transferCandidates, queryFn: fetchTransferCandidates, ...LIVE });

export const useSentManagerRequests = (page = 1) =>
  useQuery({
    queryKey: [...teamKeys.managerRequests, 'sent', page],
    queryFn: () => fetchSentManagerRequests(page),
    placeholderData: keepPreviousData,
    ...LIVE,
  });

export const useManagerCandidates = () =>
  useQuery({ queryKey: teamKeys.managerCandidates, queryFn: fetchManagerCandidates, ...LIVE });
