import type { PendingType } from './types';

export const PENDING_LABELS: Record<PendingType, string> = {
  reservations: 'Reservas para aprovar',
  transfers: 'Transferências de colaborador',
  managerRequests: 'Passagens e integrações de equipe',
};
