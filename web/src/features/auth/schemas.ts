import { z } from 'zod';
import { messageFor } from '@/lib/errors';

export const loginSchema = z.object({
  // A API aceita acento e domínio sem ponto, como `admin@localhost`.
  email: z.email({ pattern: z.regexes.unicodeEmail, error: 'Informe um e-mail válido.' }),
  password: z.string().min(1, 'Informe a senha.'),
});

/** Mesma regra da API (RF78); quem decide é a API. */
export const newPasswordSchema = z
  .object({
    newPassword: z
      .string()
      // O limite do bcrypt é em bytes: acento e emoji contam mais de um.
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        'Senha longa demais: o máximo é 72 caracteres, e acentos contam mais.',
      )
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
