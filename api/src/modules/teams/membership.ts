import type { Prisma } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import type { TransactionClient } from '../../common/prisma/prisma.service';
import type { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';

/** Teto de equipes por gerente (RF55). Não vale para o vínculo feito pelo admin. */
export const MANAGER_TEAM_LIMIT = 3;

/**
 * RF55, RNF24: recusa quem já gerencia o máximo de equipes, sem contar `teamId`. Chamar com
 * `lockMembership` já pega.
 */
export async function assertTeamLimit(
  tx: TransactionClient,
  userId: string,
  teamId?: string,
): Promise<void> {
  const managed = await tx.teamManager.count({
    where: { userId, ...(teamId ? { teamId: { not: teamId } } : {}) },
  });
  if (managed >= MANAGER_TEAM_LIMIT) throw new BusinessRuleError('MANAGER_TEAM_LIMIT');
}

/**
 * RF79, regra 3.2 ("equipe sempre com gerente"): recusa tirar quem é a única pessoa gerente de uma
 * equipe, mesmo vazia. Chamar com `lockMembership` já pega.
 */
export async function assertNotLastManager(tx: TransactionClient, userId: string): Promise<void> {
  const orphaned = await tx.team.count({
    where: { managers: { some: { userId }, every: { userId } } },
  });
  if (orphaned > 0) throw new BusinessRuleError('LAST_TEAM_MANAGER');
}

/**
 * Cancela os pedidos pendentes que perderam a validade porque estas pessoas deixaram de gerenciar
 * (a equipe indicada, ou todas), avisando quem pediu e auditando.
 */
export async function cancelRequestsOf(
  tx: TransactionClient,
  audit: AuditService,
  { userIds, teamId, actorId }: { userIds: string[]; teamId?: string; actorId: string },
): Promise<void> {
  const canceled = { status: 'canceled' as const, decidedAt: new Date() };
  const transfers = await tx.teamTransfer.findMany({
    where: {
      status: 'pending',
      requestedById: { in: userIds },
      ...(teamId ? { OR: [{ fromTeamId: teamId }, { toTeamId: teamId }] } : {}),
    },
  });
  const requests = await tx.teamManagerRequest.findMany({
    where: {
      status: 'pending',
      teamId,
      OR: [{ fromManagerId: { in: userIds } }, { toManagerId: { in: userIds } }],
    },
  });
  for (const one of transfers) {
    await tx.teamTransfer.update({ where: { id: one.id }, data: canceled });
    await notify(
      tx,
      [one.requestedById],
      'transfer_decided',
      'Transferência cancelada: a gerência da equipe mudou.',
      { transferId: one.id },
    );
    await audit.record(
      {
        type: 'automatic',
        area: 'teams',
        actorId,
        action: 'transfer_canceled',
        entity: 'team_transfer',
        entityId: one.id,
      },
      tx,
    );
  }
  await cancelManagerRequests(tx, audit, requests, actorId);
}

/**
 * Quem o admin acabou de vincular não precisa mais responder ao pedido de entrada. O pedido para
 * passar a equipe continua valendo: quem pediu ainda quer sair.
 */
export async function cancelJoinRequestsTo(
  tx: TransactionClient,
  audit: AuditService,
  { userIds, teamId, actorId }: { userIds: string[]; teamId: string; actorId: string },
): Promise<void> {
  const requests = await tx.teamManagerRequest.findMany({
    where: { status: 'pending', type: 'join', teamId, toManagerId: { in: userIds } },
  });
  await cancelManagerRequests(tx, audit, requests, actorId);
}

async function cancelManagerRequests(
  tx: TransactionClient,
  audit: AuditService,
  requests: { id: string; fromManagerId: string }[],
  actorId: string,
): Promise<void> {
  for (const one of requests) {
    await tx.teamManagerRequest.update({
      where: { id: one.id },
      data: { status: 'canceled', decidedAt: new Date() },
    });
    await notify(
      tx,
      [one.fromManagerId],
      'manager_request_decided',
      'Solicitação de gerência cancelada: a gerência da equipe mudou.',
      { requestId: one.id },
    );
    await audit.record(
      {
        type: 'automatic',
        area: 'teams',
        actorId,
        action: 'manager_request_canceled',
        entity: 'team_manager_request',
        entityId: one.id,
      },
      tx,
    );
  }
}

/**
 * A agenda guarda a equipe atual do dono, que decide quem vê o nome (RF40) e para qual fila vão
 * as pendentes (RF83). Vale para todas as reservas dele, e não só para as pendentes.
 */
export async function moveReservationsInAgenda(
  tx: TransactionClient,
  userId: string,
  teamId: string | null,
): Promise<void> {
  await tx.reservationAgendaView.updateMany({ where: { ownerId: userId }, data: { teamId } });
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
  await tx.user.update({ where: { id: user.id }, data: { teamId: toTeamId } });
  await tx.teamTransfer.updateMany({
    where: { userId: user.id, status: 'pending' },
    data: { status: 'canceled', decidedAt: new Date() },
  });
  await moveReservationsInAgenda(tx, user.id, toTeamId);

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
