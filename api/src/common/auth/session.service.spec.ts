import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { SESSION_COOKIE, SessionService } from './session.service';

const jwt = new JwtService({ secret: 'segredo-de-teste-com-mais-de-32-caracteres' });
const service = new SessionService(jwt);

describe('SessionService', () => {
  it('ADR 0006: cria cookie httpOnly, SameSite=Lax, de 8 horas, legível de volta', async () => {
    const cookie = jest.fn();
    await service.start({ req: { secure: true }, cookie } as unknown as Response, 'u1', 3);

    const [name, token, options] = cookie.mock.calls[0] as [string, string, object];
    expect(name).toBe(SESSION_COOKIE);
    expect(options).toMatchObject({
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      maxAge: 8 * 60 * 60 * 1000,
    });
    await expect(
      service.read({ cookies: { [name]: token } } as unknown as Request),
    ).resolves.toMatchObject({ sub: 'u1', sv: 3 });
  });

  it.each([undefined, {}, { [SESSION_COOKIE]: 'adulterado' }])(
    'recusa cookie ausente ou inválido (%j)',
    async (cookies) => {
      await expect(service.read({ cookies } as unknown as Request)).resolves.toBeNull();
    },
  );

  it('UC01: limpa o cookie ao sair', () => {
    const clearCookie = jest.fn();

    service.end({ req: { secure: false }, clearCookie } as unknown as Response);

    expect(clearCookie).toHaveBeenCalledWith(
      SESSION_COOKIE,
      expect.objectContaining({ httpOnly: true, secure: false }),
    );
  });
});
