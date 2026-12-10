import type { Prisma, ReservationStatus, ResourceCategory } from '@prisma/client';
import { addDays, startOfDay } from '../../../common/time/time';

export interface ReservationFilter {
  status?: ReservationStatus[];
  category?: ResourceCategory;
  resourceId?: string;
  /** Dias `AAAA-MM-DD` de Brasília, os dois inclusive. */
  from?: string;
  to?: string;
}

/**
 * RF90: condições para somar, com `AND`, ao escopo de quem consulta. Um filtro só restringe; nunca
 * substitui o escopo. O período vale para quem se sobrepõe a ele.
 */
export function reservationFilters(filter: ReservationFilter): Prisma.ReservationWhereInput[] {
  const { status, category, resourceId, from, to } = filter;
  return [
    ...(status?.length ? [{ statusControl: { status: { in: status } } }] : []),
    ...(category ? [{ resource: { category } }] : []),
    ...(resourceId ? [{ resourceId }] : []),
    ...(from ? [{ endAt: { gt: startOfDay(from) } }] : []),
    ...(to ? [{ startAt: { lt: startOfDay(addDays(to, 1)) } }] : []),
  ];
}
