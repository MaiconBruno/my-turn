import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { notify } from '../notifications/notify';
import { describeBooking, lockReservation } from '../reservations/commands/shared';
import { projectReservation } from '../reservations/projection/agenda';
import { isLastHour } from '../reservations/rules/reservation-rules';

const REASON = 'não aprovada a tempo';
const HOUR_MS = 60 * 60 * 1000;

/** RF73: pedido sem decisão até 1 hora antes do início é cancelado pelo sistema. */
@Injectable()
export class AutoCancelJob {
  private readonly logger = new Logger(AutoCancelJob.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async run(now: Date = new Date()): Promise<number> {
    const due = await this.prisma.reservationStatusControl.findMany({
      where: { status: 'pending', periodStart: { lt: new Date(now.getTime() + HOUR_MS) } },
      select: { reservationId: true },
    });
    let canceled = 0;
    for (const { reservationId } of due) {
      // Uma transação por reserva: a falha de uma não segura as demais.
      try {
        if (await this.cancel(reservationId, now)) canceled += 1;
      } catch (error) {
        this.logger.error(`Falha ao cancelar a reserva ${reservationId}`, String(error));
      }
    }
    return canceled;
  }

  private cancel(reservationId: string, now: Date): Promise<boolean> {
    return this.prisma.transaction(async (tx) => {
      const current = await lockReservation(tx, reservationId);
      // Alguém decidiu ou remarcou enquanto o job esperava as travas.
      if (current.statusControl.status !== 'pending' || !isLastHour(current.startAt, now)) {
        return false;
      }
      await tx.reservationStatusControl.update({
        where: { reservationId },
        data: {
          status: 'canceled',
          statusReason: REASON,
          occupiesSlot: false,
          version: { increment: 1 },
        },
      });
      await projectReservation(tx, reservationId);
      await notify(
        tx,
        [current.ownerId, ...current.participantIds],
        'reservation_auto_canceled',
        `A reserva de ${describeBooking(current.resource.name, current.startAt)} foi cancelada: ${REASON}.`,
        { reservationId },
      );
      await this.audit.record(
        {
          type: 'automatic',
          area: 'reservations',
          action: 'reservation_auto_canceled',
          entity: 'reservation',
          entityId: reservationId,
          details: { reason: REASON },
        },
        tx,
      );
      return true;
    });
  }
}
