import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ChangePasswordDto } from './change-password.dto';
import { LoginDto } from './login.dto';

const invalid = (type: new () => object, body: object) =>
  validateSync(plainToInstance(type, body)).map((error) => error.property);

describe('DTOs de acesso', () => {
  // 'é' ocupa 2 bytes em UTF-8; o bcrypt ignora o que passa de 72 bytes.
  const fits = 'é'.repeat(36);
  const over = `${fits}a`;

  it('RF78: a nova senha vai até 72 bytes, não 72 caracteres', () => {
    expect(invalid(ChangePasswordDto, { newPassword: fits })).toEqual([]);
    expect(invalid(ChangePasswordDto, { newPassword: over })).toEqual(['newPassword']);
  });

  it('UC01: a senha do login segue o mesmo limite em bytes', () => {
    expect(invalid(LoginDto, { email: 'a@a.com', password: fits })).toEqual([]);
    expect(invalid(LoginDto, { email: 'a@a.com', password: over })).toEqual(['password']);
    expect(invalid(LoginDto, { email: 'a@a.com', password: '' })).toEqual(['password']);
  });

  // Surrogate isolado é JSON válido; medir os bytes com `encodeURI` lançava `URI malformed`.
  it.each(['\ud800', 'senha\udfff'])(
    'UC01: surrogate isolado na senha não vira erro (%j)',
    (text) => {
      expect(invalid(LoginDto, { email: 'a@a.com', password: text })).toEqual([]);
      expect(invalid(ChangePasswordDto, { newPassword: text })).toEqual([]);
    },
  );

  it.each(['\ud800@a.com', 'a@\ud800.com'])(
    'UC01: e-mail com surrogate isolado é inválido (%j)',
    (email) => {
      expect(invalid(LoginDto, { email, password: 'x' })).toEqual(['email']);
    },
  );

  it('UC01: senha e e-mail que não são texto são inválidos', () => {
    expect(invalid(LoginDto, { email: 1, password: 1 })).toEqual(['email', 'password']);
    expect(invalid(ChangePasswordDto, {})).toEqual(['newPassword']);
  });
});
