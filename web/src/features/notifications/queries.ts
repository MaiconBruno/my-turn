import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { LIVE } from '@/lib/query';
import { fetchNotifications, fetchSummary } from './api';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (page: number) => ['notifications', 'list', page] as const,
  summary: ['notifications', 'summary'] as const,
};

/** Sem WebSocket: o contador é consultado a cada 30 segundos e ao voltar para a aba. */
export const useSummary = () =>
  useQuery({
    queryKey: notificationKeys.summary,
    queryFn: fetchSummary,
    refetchInterval: 30_000,
    refetchOnWindowFocus: 'always',
  });

export const useNotifications = (page = 1) =>
  useQuery({
    queryKey: notificationKeys.list(page),
    queryFn: () => fetchNotifications(page),
    placeholderData: keepPreviousData,
    ...LIVE,
  });
