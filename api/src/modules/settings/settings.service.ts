import { Injectable } from '@nestjs/common';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { PrismaService, type TransactionClient } from '../../common/prisma/prisma.service';
import { fromTimeColumn, toTimeColumn } from '../../common/time/time';
import { AuditService } from '../audit/audit.service';
import {
  cancelReservations,
  findFuture,
  peopleOf,
  toImpact,
  type ImpactItem,
} from '../reservation-impact/reservation-impact';
import { lockPeople, lockResources } from '../reservations/locking/locks';
import type { CategoryRuleDto, OpeningDto } from './dto/settings.dto';
import { isOutsideHours } from './outside-hours';

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async read() {
    const categoryRules = await this.prisma.categoryRules.findMany({
      orderBy: { category: 'asc' },
    });
    return { businessHours: await this.hours(this.prisma), categoryRules };
  }

  async previewHours(days: OpeningDto[]): Promise<ImpactItem[]> {
    this.assertValid(days);
    return toImpact((await findFuture(this.prisma, {})).filter((r) => isOutsideHours(r, days)));
  }

  /** UC12, RF20, RF71. */
  async updateHours(actorId: string, days: OpeningDto[], confirm = false): Promise<ImpactItem[]> {
    this.assertValid(days);
    return this.prisma.transaction(async (tx) => {
      // Vale para todos os recursos: trava todos, para nenhuma reserva nascer no meio.
      const resources = await tx.resource.findMany({ select: { id: true } });
      await lockResources(
        tx,
        resources.map((one) => one.id),
      );
      const affected = (await findFuture(tx, {})).filter((one) => isOutsideHours(one, days));
      if (affected.length > 0 && !confirm) {
        throw new BusinessRuleError('IMPACT_CONFIRMATION_REQUIRED');
      }
      await lockPeople(tx, peopleOf(affected));
      const before = await this.hours(tx);
      await tx.businessHours.deleteMany({});
      await tx.businessHours.createMany({
        data: days.map((day) => ({
          weekday: day.weekday,
          opensAt: toTimeColumn(day.opensAt),
          closesAt: toTimeColumn(day.closesAt),
        })),
      });
      await cancelReservations(tx, this.audit, affected, {
        actorId,
        reason: 'Horário de funcionamento alterado',
        notification: 'reservation_canceled',
      });
      await this.record(tx, actorId, 'business_hours_changed', { before, after: days });
      return toImpact(affected);
    });
  }

  /** Antecedência e limite valem só para reservas novas (RF71). */
  async updateRules(actorId: string, rules: CategoryRuleDto[]): Promise<void> {
    await this.prisma.transaction(async (tx) => {
      const before = await tx.categoryRules.findMany();
      for (const { category, maxAdvanceDays, maxActiveReservations } of rules) {
        const data = { maxAdvanceDays, maxActiveReservations };
        await tx.categoryRules.upsert({
          where: { category },
          update: data,
          create: { category, ...data },
        });
      }
      await this.record(tx, actorId, 'category_rules_changed', { before, after: rules });
    });
  }

  private async hours(db: TransactionClient): Promise<OpeningDto[]> {
    const rows = await db.businessHours.findMany({ orderBy: { weekday: 'asc' } });
    return rows.map((row) => ({
      weekday: row.weekday,
      opensAt: fromTimeColumn(row.opensAt),
      closesAt: fromTimeColumn(row.closesAt),
    }));
  }

  private assertValid(days: OpeningDto[]): void {
    if (days.some((day) => day.closesAt <= day.opensAt)) {
      throw new BusinessRuleError('INVALID_BUSINESS_HOURS');
    }
  }

  private record(
    tx: TransactionClient,
    actorId: string,
    action: string,
    details: Record<string, unknown>,
  ): Promise<void> {
    return this.audit.record(
      { type: 'action', area: 'settings', actorId, action, entity: 'settings', details },
      tx,
    );
  }
}
