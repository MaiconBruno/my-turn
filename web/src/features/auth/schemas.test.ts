import { describe, expect, it } from 'vitest';
import { loginSchema, newPasswordSchema } from './schemas';

const password = (newPassword: string, confirmation = newPassword) =>
  newPasswordSchema.safeParse({ newPassword, confirmation }).success;

describe('schemas de acesso', () => {
  it('UC01: o login exige e-mail válido e senha', () => {
    expect(loginSchema.safeParse({ email: 'a@a.com', password: 'x' }).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'a', password: '' }).success).toBe(false);
  });

  it('RF78: exige 8 caracteres, letra, número e confirmação igual', () => {
    expect(password('Senha123')).toBe(true);
    expect(password('curta1')).toBe(false);
    expect(password('somenteletras')).toBe(false);
    expect(password('12345678')).toBe(false);
    expect(password(`a1${'x'.repeat(80)}`)).toBe(false);
    expect(password('Senha123', 'Senha124')).toBe(false);
  });
});
