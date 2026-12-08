import { z } from 'zod';
import { messageFor } from '@/lib/errors';

export const loginSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
});

/** Mesma regra da API (RF78); quem decide é a API. */
export const newPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .max(72, 'Use no máximo 72 caracteres.')
      .refine(
        (value) => value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value),
        messageFor('WEAK_PASSWORD'),
      ),
    confirmation: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmation, {
    path: ['confirmation'],
    error: 'As senhas não são iguais.',
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
