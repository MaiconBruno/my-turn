import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import type { AppConfigService } from '../../config/types';

/** E-mail só para convite e recuperação de senha (casos de uso 3.11). */
@Injectable()
export class MailService {
  private readonly transport: Transporter;
  private readonly from: string;
  private readonly appUrl: string;

  constructor(@Inject(ConfigService) config: AppConfigService) {
    this.transport = createTransport({
      host: config.get('SMTP_HOST', { infer: true }),
      port: config.get('SMTP_PORT', { infer: true }),
      connectionTimeout: 5000,
    });
    this.from = config.get('MAIL_FROM', { infer: true });
    this.appUrl = config.get('APP_URL', { infer: true }).replace(/\/$/, '');
  }

  async sendInvitation(to: string, token: string): Promise<void> {
    await this.transport.sendMail({
      from: this.from,
      to,
      subject: 'Seu convite para o Falqon My Turn',
      text: `Você foi convidado para o Falqon My Turn.\n\nCrie sua senha em ${this.appUrl}/convite/${token}\n\nO link vale 7 dias e só pode ser usado uma vez.`,
    });
  }

  async sendPasswordReset(to: string, token: string): Promise<void> {
    await this.transport.sendMail({
      from: this.from,
      to,
      subject: 'Redefinição de senha do Falqon My Turn',
      text: `Recebemos um pedido para redefinir a sua senha.\n\nCrie a senha nova em ${this.appUrl}/redefinir-senha/${token}\n\nO link vale 1 hora e só pode ser usado uma vez. Se não foi você, ignore este e-mail.`,
    });
  }
}
