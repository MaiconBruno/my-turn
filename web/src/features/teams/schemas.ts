import { z } from 'zod';

export const teamSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da equipe.').max(80, 'Use até 80 caracteres.'),
  managerId: z.string().min(1, 'Escolha o gerente.'),
});

export type TeamValues = z.infer<typeof teamSchema>;
