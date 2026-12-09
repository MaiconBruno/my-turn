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
});
