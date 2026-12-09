import type { PrismaService } from '../../common/prisma/prisma.service';
import type { AuditService } from '../audit/audit.service';
import { hashPassword } from '../auth/password';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  const tx = {
    user: { update: jest.fn() },
    reservationAgendaView: { updateMany: jest.fn() },
    passwordReset: { updateMany: jest.fn() },
    $executeRaw: jest.fn(),
    $queryRaw: jest.fn(),
  };
  const prisma = {
    user: { findUniqueOrThrow: jest.fn() },
    transaction: (work: (client: typeof tx) => unknown) => work(tx),
  };
  const audit = { record: jest.fn() };
  const service = new ProfileService(
    prisma as unknown as PrismaService,
    audit as unknown as AuditService,
  );
  let passwordHash: string;
  const stored = {
    id: 'u1',
    name: 'Ana',
    email: 'ana@falqon.test',
    role: 'collaborator',
    isBlocked: false,
  };

  beforeAll(async () => {
    passwordHash = await hashPassword('Senha-atual-1');
  });

  beforeEach(() => {
    jest.clearAllMocks();
    tx.user.update.mockResolvedValue({ sessionVersion: 3 });
  });

  it.each([
    [{ name: 'Produto' }, 'Produto'],
    [null, null],
  ])('UC33: mostra o perfil com a equipe %o, sem o hash da senha', async (team, teamName) => {
    prisma.user.findUniqueOrThrow.mockResolvedValue({ ...stored, passwordHash, team });

    await expect(service.read('u1')).resolves.toEqual({ ...stored, teamName });
  });

  it('UC33, RF66: troca o nome, atualiza a agenda e audita', async () => {
    await service.rename('u1', 'Ana Lima');

    expect(tx.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { name: 'Ana Lima' },
    });
    expect(tx.reservationAgendaView.updateMany).toHaveBeenCalledWith({
      where: { ownerId: 'u1' },
      data: { ownerName: 'Ana Lima' },
    });
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'profile_updated' }),
      tx,
    );
  });

  it('UC33, RNF26: troca a senha e devolve a nova versão de sessão', async () => {
    prisma.user.findUniqueOrThrow.mockResolvedValue({ ...stored, passwordHash });

    await expect(service.changePassword('u1', 'Senha-atual-1', 'Senha-nova-2')).resolves.toBe(3);
    // RNF26: link de redefinição pedido antes deixa de valer.
    expect(tx.passwordReset.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'u1', usedAt: null } }),
    );
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'password_changed' }),
      tx,
    );
  });

  it.each([
    ['errada-1', 'Senha-nova-2', 'CURRENT_PASSWORD_INVALID'],
    ['Senha-atual-1', 'curta', 'WEAK_PASSWORD'],
    ['Senha-atual-1', 'Senha-atual-1', 'PASSWORD_SAME_AS_CURRENT'],
  ])('RF66: recusa a troca com senha atual %s e nova %s', async (current, next, code) => {
    prisma.user.findUniqueOrThrow.mockResolvedValue({ ...stored, passwordHash });

    await expect(service.changePassword('u1', current, next)).rejects.toMatchObject({ code });
    expect(tx.user.update).not.toHaveBeenCalled();
  });
});
