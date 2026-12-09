import type { TransactionClient } from '../prisma/prisma.service';
import {
  assertTeamScope,
  canActOnUser,
  canAddParticipant,
  currentActor,
  isManagerOf,
} from './access';

function fake({ links = 0, members = 0, actor = null as object | null } = {}) {
  const db = {
    teamManager: { count: jest.fn().mockResolvedValue(links) },
    user: {
      count: jest.fn().mockResolvedValue(members),
      findUnique: jest.fn().mockResolvedValue(actor),
    },
  };
  return { db, client: db as unknown as TransactionClient };
}

describe('escopo de equipe', () => {
  it('RNF02: gerencia a equipe quem tem o vínculo', async () => {
    await expect(isManagerOf(fake({ links: 1 }).client, 'g', 't')).resolves.toBe(true);
    await expect(isManagerOf(fake().client, 'g', 't')).resolves.toBe(false);
  });

  it('RNF02: age sobre quem é membro de uma equipe gerida', async () => {
    const { db, client } = fake({ members: 1 });

    await expect(canActOnUser(client, 'g', 'p')).resolves.toBe(true);
    expect(db.user.count).toHaveBeenCalledWith({
      where: { id: 'p', team: { managers: { some: { userId: 'g' } } } },
    });
  });

  it('RNF02: fora da equipe é FORBIDDEN_SCOPE, e o admin alcança qualquer uma', async () => {
    const manager = { id: 'g', role: 'manager' as const };

    await expect(assertTeamScope(fake().client, manager, 't')).rejects.toMatchObject({
      code: 'FORBIDDEN_SCOPE',
    });
    await expect(assertTeamScope(fake({ links: 1 }).client, manager, 't')).resolves.toBeUndefined();
    await expect(
      assertTeamScope(fake().client, { id: 'a', role: 'admin' }, 't'),
    ).resolves.toBeUndefined();
  });

  it.each([
    ['quem não existe', null, 0, false],
    ['o admin, qualquer pessoa', { role: 'admin' }, 0, true],
    ['o gerente, membro das equipes dele', { role: 'manager' }, 1, true],
    ['o gerente, alguém de fora', { role: 'manager' }, 0, false],
    ['o colaborador, da própria equipe', { role: 'collaborator', teamId: 't' }, 1, true],
    ['o colaborador, de outra equipe', { role: 'collaborator', teamId: 't' }, 0, false],
    ['o colaborador sem equipe, ninguém', { role: 'collaborator', teamId: null }, 1, false],
  ])('RF59: participantes — %s', async (_who, actor, members, allowed) => {
    await expect(canAddParticipant(fake({ actor, members }).client, 'a', 'p')).resolves.toBe(
      allowed,
    );
  });

  it.each([
    null,
    { id: 'a', role: 'collaborator', anonymizedAt: null },
    { id: 'a', role: 'manager', anonymizedAt: new Date() },
  ])('RNF02: quem perdeu o nível depois da sessão é recusado (%o)', async (actor) => {
    await expect(currentActor(fake({ actor }).client, 'a')).rejects.toMatchObject({
      code: 'FORBIDDEN_ROLE',
    });
  });

  it('RNF02: devolve o nível atual de quem pede', async () => {
    const actor = { id: 'a', role: 'manager', anonymizedAt: null };

    await expect(currentActor(fake({ actor }).client, 'a')).resolves.toEqual({
      id: 'a',
      role: 'manager',
    });
  });
});
