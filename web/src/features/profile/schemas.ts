import { z } from 'zod';

export const nameSchema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome.').max(120, 'Use até 120 caracteres.'),
});

export type NameValues = z.infer<typeof nameSchema>;
