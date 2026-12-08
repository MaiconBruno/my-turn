import type { Prisma } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import type { TransactionClient } from '../../common/prisma/prisma.service';
import type { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';
import { lockTeams } from '../reservations/locking/locks';

/** Teto de equipes por gerente (RF55). Não vale para o vínculo feito pelo admin. */
export const MANAGER_TEAM_LIMIT = 3;

/**
 * RF79: recusa tirar a pessoa quando ela é a única gerente de uma equipe com colaboradores.
 * Trava as equipes antes de olhar, para dois pedidos simultâneos não esvaziarem a mesma.
 */
export async function assertNotLastManager(tx: TransactionClient, userId: string): Promise<void> {
  const links = await tx.teamManager.findMany({ where: { userId } });
  await lockTeams(
    tx,
    links.map((link) => link.teamId),
  );
  const orphaned = await tx.team.count({
    where: {
      managers: { some: { userId }, every: { userId } },
      members: { some: {} },
    },
  });
  if (orphaned > 0) throw new BusinessRuleError('LAST_TEAM_MANAGER');
}

/** RF83: as pendentes passam para a fila de aprovação da equipe nova (ou do admin). */
export async function movePendingReservations(
  tx: TransactionClient,
  userId: string,
  teamId: string | null,
): Promise<void> {
  await tx.reservationAgendaView.updateMany({
    where: { ownerId: userId, status: 'pending' },
    data: { teamId },
  });
}

interface Move {
  user: { id: string; teamId: string | null };
  toTeamId: string | null;
  actorId: string;
  action: string;
}

/** Entrada, saída ou troca de equipe de um colaborador, com avisos (RF13) e auditoria. */
export async function moveCollaborator(
  tx: TransactionClient,
  audit: AuditService,
  { user, toTeamId, actorId, action }: Move,
): Promise<void> {
  const teamIds = [user.teamId, toTeamId].filter((id): id is string => id !== null);
  await lockTeams(tx, teamIds);
  await tx.user.update({ where: { id: user.id }, data: { teamId: toTeamId } });
  await tx.teamTransfer.updateMany({
    where: { userId: user.id, status: 'pending' },
    data: { status: 'canceled', decidedAt: new Date() },
  });
  await movePendingReservations(tx, user.id, toTeamId);

  const payload: Prisma.InputJsonObject = { userId: user.id, fromTeamId: user.teamId, toTeamId };
  await notify(tx, [user.id], 'team_changed', 'Sua equipe mudou. Confirme a leitura.', payload);
  const others = await tx.user.findMany({
    where: {
      id: { not: user.id },
      OR: [
        { managedTeams: { some: { teamId: { in: teamIds } } } },
        ...(toTeamId ? [{ teamId: toTeamId }] : []),
      ],
    },
    select: { id: true },
  });
  await notify(
    tx,
    others.map((other) => other.id),
    'team_changed',
    'Houve uma mudança de membros na sua equipe.',
    payload,
  );
  await audit.record(
    {
      type: 'action',
      area: 'teams',
      actorId,
      action,
      entity: 'user',
      entityId: user.id,
      details: { before: user.teamId, after: toTeamId },
    },
    tx,
  );
}
