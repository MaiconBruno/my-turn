import { z } from 'zod';

export const inviteSchema = z.object({
  email: z.email({ pattern: z.regexes.unicodeEmail, error: 'Informe um e-mail válido.' }),
  role: z.enum(['manager', 'collaborator']),
  teamId: z.string(),
});

export type InviteValues = z.infer<typeof inviteSchema>;

export const ROLE_LABELS = {
  admin: 'Administrador',
  manager: 'Gerente',
  collaborator: 'Colaborador',
};
