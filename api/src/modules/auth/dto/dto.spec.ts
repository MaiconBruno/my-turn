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
});
