import { useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import {
  fetchManagerCandidates,
  fetchSentManagerRequests,
  fetchSentTransfers,
  fetchTeamDirectory,
  fetchTeams,
  fetchTransferCandidates,
} from './api';

// Todas começam por `teams`: invalidar `all` atualiza o conjunto.
export const teamKeys = {
  all: ['teams'] as const,
  directory: ['teams', 'directory'] as const,
  transfers: ['teams', 'transfers'] as const,
  transferCandidates: ['teams', 'transfers', 'candidates'] as const,
  managerRequests: ['teams', 'manager-requests'] as const,
  managerCandidates: ['teams', 'manager-requests', 'candidates'] as const,
};

export const useTeams = () => useQuery({ queryKey: teamKeys.all, queryFn: fetchTeams, ...LIVE });

export const useTeamDirectory = () =>
  useQuery({ queryKey: teamKeys.directory, queryFn: fetchTeamDirectory, ...LIVE });

export const useSentTransfers = () =>
  useQuery({ queryKey: teamKeys.transfers, queryFn: fetchSentTransfers, ...LIVE });

export const useTransferCandidates = () =>
  useQuery({ queryKey: teamKeys.transferCandidates, queryFn: fetchTransferCandidates, ...LIVE });

export const useSentManagerRequests = () =>
  useQuery({ queryKey: teamKeys.managerRequests, queryFn: fetchSentManagerRequests, ...LIVE });

export const useManagerCandidates = () =>
  useQuery({ queryKey: teamKeys.managerCandidates, queryFn: fetchManagerCandidates, ...LIVE });
