export type AgendaViewMode = 'day' | 'week' | 'month';

export interface Opening {
  /** 0 = domingo. */
  weekday: number;
  opensAt: string;
  closesAt: string;
}

export interface AgendaEntry {
  startAt: string;
  endAt: string;
  /** Unidades ocupadas, em equipamento. */
  quantity: number | null;
  /** Nulo quando quem consulta só pode ver que o horário está ocupado (RF40). */
  reservation: {
    id: string;
    status: string;
    ownerName: string;
    participating: boolean;
  } | null;
}
