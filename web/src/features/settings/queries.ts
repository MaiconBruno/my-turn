import { useQuery } from '@tanstack/react-query';
import { fetchSettings } from './api';

export const settingsKeys = { all: ['settings'] as const };

export const useSettings = () => useQuery({ queryKey: settingsKeys.all, queryFn: fetchSettings });
