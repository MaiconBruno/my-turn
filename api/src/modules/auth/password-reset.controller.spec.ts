import { PasswordResetController } from './password-reset.controller';
import type { PasswordResetService } from './password-reset.service';

describe('PasswordResetController', () => {
  const resets = { request: jest.fn(), check: jest.fn(), reset: jest.fn() };
  const controller = new PasswordResetController(resets as unknown as PasswordResetService);

  it('UC24: repassa o pedido, a conferência e a senha nova ao service', async () => {
    await controller.forgot({ email: 'ana@falqon.test' });
    await controller.check('abc');
    await controller.reset('abc', { newPassword: 'Senha-nova-2' });

    expect(resets.request).toHaveBeenCalledWith('ana@falqon.test');
    expect(resets.check).toHaveBeenCalledWith('abc');
    expect(resets.reset).toHaveBeenCalledWith('abc', 'Senha-nova-2');
  });
});
