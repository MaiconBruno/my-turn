import { assertStrongPassword, hashPassword, verifyPassword } from './password';

describe('senha', () => {
  it.each(['curta1', 'somenteletras', '12345678'])('RF78: recusa "%s"', (password) => {
    expect(() => {
      assertStrongPassword(password);
    }).toThrow('mínimo 8 caracteres');
  });

  it('RF78, RNF01: aceita senha forte e guarda só o hash', async () => {
    expect(() => {
      assertStrongPassword('çãoção12');
    }).not.toThrow();
    const hash = await hashPassword('Senha123');

    expect(hash).not.toContain('Senha123');
    await expect(verifyPassword('Senha123', hash)).resolves.toBe(true);
  });
});
