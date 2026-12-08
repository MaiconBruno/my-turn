import { Prisma } from '@prisma/client';
import type { PrismaService } from '../../common/prisma/prisma.service';
import type { AuditService } from '../audit/audit.service';
import { AuthService } from './auth.service';
import { hashPassword } from './password';

describe('AuthService', () => {
  let stored: Record<string, unknown>;
  const tx = { user: { update: jest.fn() } };
  const prisma = {
    user: { findUnique: jest.fn(), findUniqueOrThrow: jest.fn() },
    transaction: (work: (client: typeof tx) => unknown) => work(tx),
  };
  const audit = { record: jest.fn() };
  const service = new AuthService(
    prisma as unknown as PrismaService,
    audit as unknown as AuditService,
  );

  beforeAll(async () => {
    stored = {
      id: 'u1',
      name: 'Ana',
      email: 'ana@falqon.test',
      role: 'admin',
      isBlocked: false,
      mustChangePassword: true,
      sessionVersion: 1,
      anonymizedAt: null,
      passwordHash: await hashPassword('Provisoria1'),
    };
  });

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.user.findUnique.mockResolvedValue(stored);
    prisma.user.findUniqueOrThrow.mockResolvedValue(stored);
    tx.user.update.mockResolvedValue({ ...stored, mustChangePassword: false, sessionVersion: 2 });
  });

  it('UC01, RF01: entra com e-mail e senha, sem devolver o hash', async () => {
    const result = await service.login(' ana@falqon.test ', 'Provisoria1');

    expect(result.sessionVersion).toBe(1);
    expect(result.user).not.toHaveProperty('passwordHash');
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'ana@falqon.test' } });
    expect(audit.record).not.toHaveBeenCalled();
  });

  it.each([
    ['senha errada', () => undefined, 'Errada123'],
    ['e-mail inexistente', () => prisma.user.findUnique.mockResolvedValue(null), 'Provisoria1'],
    [
      'conta anonimizada',
      () => prisma.user.findUnique.mockResolvedValue({ ...stored, anonymizedAt: new Date() }),
      'Provisoria1',
    ],
  ])('RF01: recusa %s com a mesma resposta', async (_caso, arrange, password) => {
    arrange();

    await expect(service.login('ana@falqon.test', password)).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
  });

  it('RF47: troca a senha provisória, encerra outras sessões e audita na transação', async () => {
    const result = await service.changeRequiredPassword('u1', 'NovaSenha1');

    expect(result).toMatchObject({ sessionVersion: 2, user: { mustChangePassword: false } });
    expect(tx.user.update).toHaveBeenCalledWith({
      where: { id: 'u1', mustChangePassword: true },
      data: expect.objectContaining({ sessionVersion: { increment: 1 } }) as unknown,
    });
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'password_changed' }),
      tx,
    );
  });

  it.each([
    ['WEAK_PASSWORD', 'fraca'],
    ['PASSWORD_SAME_AS_CURRENT', 'Provisoria1'],
  ])('RF78: %s', async (code, password) => {
    await expect(service.changeRequiredPassword('u1', password)).rejects.toMatchObject({ code });
    expect(tx.user.update).not.toHaveBeenCalled();
  });

  it('RF47: troca concorrente que chega depois recebe SESSION_REVOKED, não erro técnico', async () => {
    tx.user.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('registro não encontrado', {
        code: 'P2025',
        clientVersion: 'x',
      }),
    );

    await expect(service.changeRequiredPassword('u1', 'NovaSenha1')).rejects.toMatchObject({
      code: 'SESSION_REVOKED',
    });
  });

  it('RNF29: outra falha do banco continua sendo erro técnico', async () => {
    tx.user.update.mockRejectedValue(new Error('sem banco'));

    await expect(service.changeRequiredPassword('u1', 'NovaSenha1')).rejects.toThrow('sem banco');
  });

  it('RNF26: sem troca pendente, não troca a senha sem a atual', async () => {
    prisma.user.findUniqueOrThrow.mockResolvedValue({ ...stored, mustChangePassword: false });

    await expect(service.changeRequiredPassword('u1', 'NovaSenha1')).rejects.toMatchObject({
      code: 'FORBIDDEN_ROLE',
    });
  });
});
