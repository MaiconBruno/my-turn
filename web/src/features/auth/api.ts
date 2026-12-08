import { isAxiosError } from 'axios';
import { http } from '@/lib/http';
import type { SessionUser } from './types';

/** Devolve `null` quando não há sessão válida. */
export async function fetchSession(): Promise<SessionUser | null> {
  try {
    const { data } = await http.get<SessionUser>('/auth/me');
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
}

export async function login(input: { email: string; password: string }): Promise<SessionUser> {
  const { data } = await http.post<SessionUser>('/auth/login', input);
  return data;
}

export async function logout(): Promise<void> {
  await http.post('/auth/logout');
}

export async function changeRequiredPassword(newPassword: string): Promise<SessionUser> {
  const { data } = await http.post<SessionUser>('/auth/change-required-password', { newPassword });
  return data;
}
