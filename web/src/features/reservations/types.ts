import type { AgendaEntry, Opening } from '@/components/shared/agenda/types';
import type { Category, Resource } from '@/features/resources/types';

export type Scope = 'upcoming' | 'past';

export type Status = 'pending' | 'confirmed' | 'refused' | 'canceled';

export interface Named {
  id: string;
  name: string;
}

export interface Person extends Named {
  teamName: string | null;
}

export interface Reservation {
  id: string;
  resource: Named & { category: Category; bookingMode: 'hourly' | 'daily' | null };
  startAt: string;
  endAt: string;
  quantity: number | null;
  status: Status;
  statusReason: string | null;
  version: number;
  requiresApproval: boolean;
  owner: Named;
  participants: Named[];
  participating: boolean;
  /** Dono, admin ou gerente da equipe do dono, conforme a API. */
  canManage: boolean;
}

export interface ResourceAgenda {
  resource: Resource;
  businessHours: Opening[];
  entries: AgendaEntry[];
}

/** Lugares do recurso num dia (BE-32). */
export interface Occupancy {
  total: number;
  entries: {
    startAt: string;
    endAt: string;
    seats: number;
    mine: boolean;
    /** Nulo quando quem consulta não pode ver quem reservou (RF40). */
    ownerName: string | null;
  }[];
}

export interface PeriodPayload {
  startAt?: string;
  endAt?: string;
  startDate?: string;
  endDate?: string;
}

export interface NewReservation extends PeriodPayload {
  commandId: string;
  resourceId: string;
  ownerId?: string;
  quantity?: number;
  participantIds?: string[];
}

export interface ReservationChange extends PeriodPayload {
  version: number;
  resourceId: string;
  quantity?: number;
  participantIds?: string[];
}
