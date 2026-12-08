import type { Response } from 'express';
import type { SessionService } from '../../common/auth/session.service';
import { AuthController } from './auth.controller';
import type { AuthService } from './auth.service';

describe('AuthController', () => {
  const user = { id: 'u1' } as never;
  const auth = {
    login: jest.fn().mockResolvedValue({ user, sessionVersion: 1 }),
    changeRequiredPassword: jest.fn().mockResolvedValue({ user, sessionVersion: 2 }),
  };
  const sessions = { start: jest.fn(), end: jest.fn() };
  const controller = new AuthController(
    auth as unknown as AuthService,
    sessions as unknown as SessionService,
  );
  const response = {} as Response;

  it('UC01: entrar abre a sessão e sair encerra', async () => {
    await expect(controller.login({ email: 'a@a', password: 'x' }, response)).resolves.toBe(user);
    expect(sessions.start).toHaveBeenCalledWith(response, 'u1', 1);
    expect(controller.me(user)).toBe(user);

    controller.logout(response);
    expect(sessions.end).toHaveBeenCalledWith(response);
  });

  it('RF47: trocar a senha renova a sessão', async () => {
    await controller.changeRequiredPassword(user, { newPassword: 'NovaSenha1' }, response);

    expect(auth.changeRequiredPassword).toHaveBeenCalledWith('u1', 'NovaSenha1');
    expect(sessions.start).toHaveBeenLastCalledWith(response, 'u1', 2);
  });
});
