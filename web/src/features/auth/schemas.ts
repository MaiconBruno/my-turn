import { z } from 'zod';
import { messageFor } from '@/lib/errors';

// A API aceita acento e domínio sem ponto, como `admin@localhost`.
const email = z.email({ pattern: z.regexes.unicodeEmail, error: 'Informe um e-mail válido.' });

export const forgotSchema = z.object({ email });
export type ForgotValues = z.infer<typeof forgotSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe a senha.'),
});

/** Mesma regra da API (RF78); quem decide é a API. */
const password = z
  .string()
  // O limite do bcrypt é em bytes: acento e emoji contam mais de um.
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    'Senha longa demais: o máximo é 72 caracteres, e acentos contam mais.',
  )
  .refine(
    (value) => value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value),
    messageFor('WEAK_PASSWORD'),
  );

const DIFFERENT = { path: ['confirmation'], error: 'As senhas não são iguais.' };

export const newPasswordSchema = z
  .object({ newPassword: password, confirmation: z.string() })
  .refine((values) => values.newPassword === values.confirmation, DIFFERENT);

export const acceptSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe seu nome.').max(120, 'Use até 120 caracteres.'),
    password,
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, DIFFERENT);

export type AcceptValues = z.infer<typeof acceptSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;

/** UC33: trocar a senha pede a atual. */
export const ownPasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual.'),
    newPassword: password,
    confirmation: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmation, DIFFERENT);

export type OwnPasswordValues = z.infer<typeof ownPasswordSchema>;
