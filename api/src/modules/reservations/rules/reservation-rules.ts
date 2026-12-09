import type { BookingMode, OccupancyMode, ResourceCategory } from '@prisma/client';
import { BusinessRuleError } from '../../../common/errors/business-rule.error';
import { addDays, daysBetween, startOfDay, toLocal } from '../../../common/time/time';
import type { OpeningDto } from '../../settings/dto/settings.dto';
import { isOutsideHours } from '../../settings/outside-hours';

const HOUR_MS = 60 * 60 * 1000;

export interface BookableResource {
  category: ResourceCategory;
  capacity: number | null;
  quantity: number | null;
  bookingMode: BookingMode | null;
  maxHours: number | null;
}

export interface Period {
  startAt: Date;
  endAt: Date;
}

/** Reserva por horário manda instantes; reserva por dia manda o primeiro e o último dia. */
export interface PeriodInput {
  startAt?: string;
  endAt?: string;
  startDate?: string;
  endDate?: string;
}

/** RF28: sala coletiva e veículo precisam de aprovação. */
export const requiresApproval = (resource: BookableResource): boolean =>
  resource.category === 'vehicle' || isCollectiveRoom(resource);

export const isCollectiveRoom = (resource: BookableResource): boolean =>
  resource.category === 'room' && (resource.capacity ?? 1) > 1;

/**
 * Sala, estação e veículo são de uso exclusivo; equipamento se conta por unidade, e a mesa
 * compartilhada se conta por lugar (ADR 0016, RF87). Só o exclusivo entra na restrição de exclusão.
 */
export const isExclusive = (resource: {
  category: ResourceCategory;
  occupancyMode: OccupancyMode;
}): boolean => resource.category !== 'equipment' && resource.occupancyMode === 'exclusive';

/** Total que a soma de ocupações não pode passar: unidades do equipamento ou lugares da mesa. */
export const capacityOf = (resource: {
  category: ResourceCategory;
  capacity: number | null;
  quantity: number | null;
}): number => (resource.category === 'equipment' ? resource.quantity : resource.capacity) ?? 0;

/** "Até 1 hora antes do início" (RF34, RF35, RF73, RF74). */
export const isLastHour = (startAt: Date, now: Date): boolean =>
  startAt.getTime() - now.getTime() < HOUR_MS;

/** RF85: pedido de aprovação na última hora nasceria vencido e a rotina o cancelaria (RF73). */
export function assertApprovalWindow(status: string, startAt: Date, now: Date): void {
  if (status === 'pending' && isLastHour(startAt, now)) {
    throw new BusinessRuleError('APPROVAL_DEADLINE_PASSED');
  }
}

/** Dia inteiro vai da meia-noite do primeiro dia à meia-noite seguinte ao último (RNF19). */
export function resolvePeriod(mode: BookingMode | null, input: PeriodInput, now: Date): Period {
  const daily = mode === 'daily';
  const from = daily ? input.startDate : input.startAt;
  const to = daily ? input.endDate : input.endAt;
  if (!from || !to) throw invalid('period');
  const startAt = daily ? startOfDay(from) : new Date(from);
  const endAt = daily ? startOfDay(addDays(to, 1)) : new Date(to);
  if (endAt <= startAt) throw invalid('endAt');
  // RF85: o dia de hoje já começou, e a reserva nasceria sem poder ser alterada nem cancelada.
  if (daily && from === toLocal(now).date) throw new BusinessRuleError('DAILY_STARTS_TOMORROW');
  if (daily ? from < toLocal(now).date : startAt <= now) throw invalid('startAt');
  return { startAt, endAt };
}

/** RF25 e RF72: funcionamento, antecedência e duração máxima. */
export function assertPeriodRules(
  resource: BookableResource,
  period: Period,
  hours: OpeningDto[],
  maxAdvanceDays: number,
  now: Date,
): void {
  if (isOutsideHours({ ...period, resource }, hours)) {
    throw new BusinessRuleError('OUTSIDE_BUSINESS_HOURS');
  }
  if (daysBetween(toLocal(now).date, toLocal(period.startAt).date) > maxAdvanceDays) {
    throw new BusinessRuleError('ADVANCE_LIMIT_EXCEEDED', { dias: maxAdvanceDays });
  }
  const duration = period.endAt.getTime() - period.startAt.getTime();
  if (resource.maxHours !== null && duration > resource.maxHours * HOUR_MS) {
    throw new BusinessRuleError('MAX_DURATION_EXCEEDED', { horas: resource.maxHours });
  }
}

/** RF31 e RF32: só sala coletiva tem participantes, e o dono ocupa um lugar. */
export function assertParticipantRules(resource: BookableResource, count: number): void {
  if (count === 0) return;
  if (!isCollectiveRoom(resource)) throw new BusinessRuleError('PARTICIPANT_NOT_ALLOWED');
  if (count + 1 > (resource.capacity ?? 1)) throw new BusinessRuleError('CAPACITY_EXCEEDED');
}

/** Equipamento reserva ao menos uma unidade; as demais categorias não têm quantidade. */
export function resolveQuantity(resource: BookableResource, requested?: number): number | null {
  if (resource.category !== 'equipment') return null;
  return requested ?? 1;
}

/** Maior número de unidades em uso ao mesmo tempo dentro do período (RF27). */
export function peakUnits(taken: (Period & { quantity: number })[], period: Period): number {
  const instants = [period.startAt, ...taken.map((item) => item.startAt)].filter(
    (instant) => instant >= period.startAt && instant < period.endAt,
  );
  return Math.max(
    ...instants.map((instant) =>
      taken
        .filter((item) => item.startAt <= instant && item.endAt > instant)
        .reduce((total, item) => total + item.quantity, 0),
    ),
  );
}

const invalid = (field: string) => new BusinessRuleError('VALIDATION_ERROR', { field });
