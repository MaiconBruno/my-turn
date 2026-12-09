// Escopo de equipe (RNF02, matriz de permissões 5). O guard diz o nível; estes helpers dizem se é a
// equipe de quem pede.
import type { SessionUser } from '../auth/types';
import { BusinessRuleError } from '../errors/business-rule.error';
import type { TransactionClient } from '../prisma/prisma.service';

export type Actor = Pick<SessionUser, 'id' | 'role'>;

export async function isManagerOf(
  db: TransactionClient,
  userId: string,
  teamId: string,
): Promise<boolean> {
  return (await db.teamManager.count({ where: { userId, teamId } })) > 0;
}

/** O alvo é membro de alguma equipe de quem pede? */
export async function canActOnUser(
  db: TransactionClient,
  managerId: string,
  targetUserId: string,
): Promise<boolean> {
  const found = await db.user.count({
    where: { id: targetUserId, team: { managers: { some: { userId: managerId } } } },
  });
  return found > 0;
}

/** RF59: o participante está no alcance de quem reserva? */
export async function canAddParticipant(
  db: TransactionClient,
  actorId: string,
  participantId: string,
): Promise<boolean> {
  const actor = await db.user.findUnique({ where: { id: actorId } });
  if (!actor) return false;
  if (actor.role === 'admin') return true;
  if (actor.role === 'manager') return canActOnUser(db, actorId, participantId);
  if (!actor.teamId) return false;
  return (await db.user.count({ where: { id: participantId, teamId: actor.teamId } })) > 0;
}

/** O admin alcança qualquer equipe; o gerente, só as dele. */
export async function assertTeamScope(
  db: TransactionClient,
  actor: Actor,
  teamId: string,
): Promise<void> {
  if (actor.role !== 'admin' && !(await isManagerOf(db, actor.id, teamId))) {
    throw new BusinessRuleError('FORBIDDEN_SCOPE');
  }
}

/**
 * Relê quem pede depois da trava de membros: o nível pode ter mudado entre a sessão e a transação.
 */
export async function currentActor(db: TransactionClient, actorId: string): Promise<Actor> {
  const user = await db.user.findUnique({ where: { id: actorId } });
  if (!user || user.anonymizedAt || user.role === 'collaborator') {
    throw new BusinessRuleError('FORBIDDEN_ROLE');
  }
  return { id: user.id, role: user.role };
}
