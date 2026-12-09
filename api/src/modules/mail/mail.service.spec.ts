import type { AppConfigService } from '../../config/types';
import { MailService } from './mail.service';

const sendMail = jest.fn().mockResolvedValue(undefined);
jest.mock('nodemailer', () => ({ createTransport: () => ({ sendMail }) }));

describe('MailService', () => {
  it('UC02, RF63: envia o link de convite a partir da APP_URL', async () => {
    const values: Record<string, unknown> = {
      APP_URL: 'http://localhost:47080/',
      MAIL_FROM: 'nao-responda@falqon.test',
    };
    const config = { get: (key: string) => values[key] } as unknown as AppConfigService;

    await new MailService(config).sendInvitation('ana@falqon.test', 'abc');

    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'ana@falqon.test',
        text: expect.stringContaining('http://localhost:47080/convite/abc') as string,
      }),
    );
  });

  it('UC24, RF48: envia o link de redefinição', async () => {
    const config = {
      get: (key: string) => (key === 'APP_URL' ? 'http://localhost:47080' : 'x@falqon.test'),
    } as unknown as AppConfigService;

    await new MailService(config).sendPasswordReset('ana@falqon.test', 'xyz');

    expect(sendMail).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringContaining('http://localhost:47080/redefinir-senha/xyz') as string,
      }),
    );
  });
});
