import { useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import { fetchTeams } from './api';

export const teamKeys = { all: ['teams'] as const };

export const useTeams = () => useQuery({ queryKey: teamKeys.all, queryFn: fetchTeams, ...LIVE });
