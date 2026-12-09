import { http } from '@/lib/http';
import type { Profile } from './types';

export const fetchProfile = async () => (await http.get<Profile>('/profile')).data;

export const renameProfile = (name: string) => http.patch('/profile', { name });

export const changeOwnPassword = (input: { currentPassword: string; newPassword: string }) =>
  http.post('/profile/password', input);
