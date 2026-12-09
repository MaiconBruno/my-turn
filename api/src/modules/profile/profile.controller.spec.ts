import type { Response } from 'express';
import type { SessionService } from '../../common/auth/session.service';
import type { SessionUser } from '../../common/auth/types';
import { ProfileController } from './profile.controller';
import type { ProfileService } from './profile.service';

describe('ProfileController', () => {
  const profile = { read: jest.fn(), rename: jest.fn(), changePassword: jest.fn() };
  const sessions = { start: jest.fn() };
  const controller = new ProfileController(
    profile as unknown as ProfileService,
    sessions as unknown as SessionService,
  );
  const user = { id: 'u1' } as SessionUser;

  it('UC33: sempre age sobre a pessoa da sessão', async () => {
    await controller.read(user);
    await controller.update(user, { name: 'Ana' });

    expect(profile.read).toHaveBeenCalledWith('u1');
    expect(profile.rename).toHaveBeenCalledWith('u1', 'Ana');
  });

  it('UC33, RNF26: a troca de senha renova o cookie de quem trocou', async () => {
    profile.changePassword.mockResolvedValue(4);
    const response = {} as Response;

    await controller.password(user, { currentPassword: 'a', newPassword: 'b' }, response);

    expect(profile.changePassword).toHaveBeenCalledWith('u1', 'a', 'b');
    expect(sessions.start).toHaveBeenCalledWith(response, 'u1', 4);
  });
});
