import { useQuery } from '@tanstack/react-query';
import { fetchProfile } from './api';

export const profileKeys = { me: ['profile'] as const };

export const useProfile = () => useQuery({ queryKey: profileKeys.me, queryFn: fetchProfile });
