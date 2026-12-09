import type { PrismaService } from '../../common/prisma/prisma.service';
import type { AuditService } from '../audit/audit.service';
import { hashToken } from '../invitations/invitations.service';
import type { MailService } from '../mail/mail.service';
import { hashPassword } from './password';
import { PasswordResetService, RESET_VALIDITY_MS } from './password-reset.service';

describe('PasswordResetService', () => {
  let user: Record<string, unknown>;
  const passwordReset = { updateMany: jest.fn(), create: jest.fn(), findFirst: jest.fn() };
  const tx = { passwordReset, user: { update: jest.fn() } };
  const prisma = {
    user: { findUnique: jest.fn() },
    passwordReset,
    transaction: (work: (client: typeof tx) => unknown) => work(tx),
  };
  const audit = { record: jest.fn() };
  const mail = { sendPasswordReset: jest.fn() };
  const service = new PasswordResetService(
    prisma as unknown as PrismaService,
    audit as unknown as AuditService,
    mail as unknown as MailService,
  );
  const link = (overrides: object = {}) => ({
    id: 'r1',
    userId: 'u1',
    usedAt: null,
    expiresAt: new Date(Date.now() + 1000),
    user,
    ...overrides,
  });

  beforeAll(async () => {
    user = {
      id: 'u1',
      email: 'ana@falqon.test',
      anonymizedAt: null,
      passwordHash: await hashPassword('Senha-atual-1'),
    };
  });

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.user.findUnique.mockResolvedValue(user);
    passwordReset.findFirst.mockResolvedValue(link());
    passwordReset.updateMany.mockResolvedValue({ count: 1 });
    mail.sendPasswordReset.mockResolvedValue(undefined);
  });

  it('UC24, RF48: grava só o hash do link, com 1 hora, e invalida os anteriores', async () => {
    const before = Date.now();
    await service.request(' ana@falqon.test ');

    const [[, token]] = mail.sendPasswordReset.mock.calls as [[string, string]];
    const [[{ data }]] = passwordReset.create.mock.calls as [
      [{ data: { tokenHash: string; expiresAt: Date } }],
    ];
    expect(data.tokenHash).toBe(hashToken(token));
    expect(data.expiresAt.getTime()).toBeGreaterThanOrEqual(before + RESET_VALIDITY_MS);
    expect(passwordReset.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'u1', usedAt: null } }),
    );
  });

  it.each([
    ['inexistente', null],
    ['anonimizado', { anonymizedAt: new Date() }],
  ])('RF48: e-mail %s responde igual, sem enviar nada', async (_caso, found) => {
    prisma.user.findUnique.mockResolvedValue(found);

    await expect(service.request('x@falqon.test')).resolves.toBeUndefined();
    expect(mail.sendPasswordReset).not.toHaveBeenCalled();
    expect(passwordReset.create).not.toHaveBeenCalled();
  });

  it('RF48, RNF30: falha de envio não aparece na resposta e vai para a auditoria', async () => {
    mail.sendPasswordReset.mockRejectedValue(new Error('recusado para ana@falqon.test'));

    await service.request('ana@falqon.test');
    await new Promise((resolve) => setImmediate(resolve));

    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'error', action: 'password_reset_email_failed' }),
    );
    expect(JSON.stringify(audit.record.mock.calls)).not.toContain('ana@falqon.test');
  });

  it('UC24: link válido é aceito na conferência', async () => {
    await expect(service.check('abc')).resolves.toBeUndefined();
  });

  it.each([
    ['desconhecido', () => null, 'RESET_TOKEN_INVALID'],
    ['já usado', () => link({ usedAt: new Date() }), 'RESET_TOKEN_INVALID'],
    [
      'de conta anonimizada',
      () => link({ user: { ...user, anonymizedAt: new Date() } }),
      'RESET_TOKEN_INVALID',
    ],
    ['vencido', () => link({ expiresAt: new Date(Date.now() - 1) }), 'RESET_TOKEN_EXPIRED'],
  ])('RF49: recusa link %s', async (_caso, found, code) => {
    passwordReset.findFirst.mockResolvedValue(found());

    await expect(service.check('abc')).rejects.toMatchObject({ code });
  });

  it('UC24, RNF26: troca a senha, encerra as sessões e audita', async () => {
    await service.reset('abc', 'Senha-nova-2');

    expect(tx.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: expect.objectContaining({
        mustChangePassword: false,
        sessionVersion: { increment: 1 },
      }) as object,
    });
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'password_changed' }),
      tx,
    );
  });

  it.each([
    ['curta', 'WEAK_PASSWORD'],
    ['Senha-atual-1', 'PASSWORD_SAME_AS_CURRENT'],
  ])('RF49: recusa a senha %s', async (password, code) => {
    await expect(service.reset('abc', password)).rejects.toMatchObject({ code });
    expect(tx.user.update).not.toHaveBeenCalled();
  });

  it('RF49: de dois envios simultâneos, o segundo é recusado', async () => {
    passwordReset.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.reset('abc', 'Senha-nova-2')).rejects.toMatchObject({
      code: 'RESET_TOKEN_INVALID',
    });
    expect(tx.user.update).not.toHaveBeenCalled();
  });
});
