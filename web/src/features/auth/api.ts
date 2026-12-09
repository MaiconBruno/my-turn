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

/** Limite de requisições excedido (arquitetura 6.1). */
export function isRateLimited(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 429;
}

export async function login(input: { email: string; password: string }): Promise<SessionUser> {
  const { data } = await http.post<SessionUser>('/auth/login', input);
  return data;
}

export async function logout(): Promise<void> {
  await http.post('/auth/logout');
}

export async function fetchInvitation(token: string): Promise<{ email: string }> {
  const { data } = await http.get<{ email: string }>(`/invitation-links/${token}`);
  return data;
}

export async function acceptInvitation(
  token: string,
  input: { name: string; password: string },
): Promise<SessionUser> {
  const { data } = await http.post<SessionUser>(`/invitation-links/${token}/accept`, input);
  return data;
}

export async function changeRequiredPassword(newPassword: string): Promise<SessionUser> {
  const { data } = await http.post<SessionUser>('/auth/change-required-password', { newPassword });
  return data;
}

export const forgotPassword = (email: string) => http.post('/auth/forgot-password', { email });

export const checkResetToken = async (token: string) => {
  await http.get(`/auth/reset-password/${token}`);
  return true;
};

export const resetPassword = (token: string, newPassword: string) =>
  http.post(`/auth/reset-password/${token}`, { newPassword });
