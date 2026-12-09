import type { Actor } from '../../../common/access/access';

export interface Viewer extends Actor {
  managedTeamIds: string[];
}

export interface Subject {
  ownerId: string;
  teamId: string | null;
  participantIds: string[];
}

/**
 * RF39, RF40 e RNF21: quem reservou só aparece para o admin, para o próprio envolvido e para o
 * gerente da equipe do dono. Para os demais o horário é só "ocupado".
 */
export function canSeeDetails(viewer: Viewer, reservation: Subject): boolean {
  return (
    viewer.role === 'admin' ||
    reservation.ownerId === viewer.id ||
    reservation.participantIds.includes(viewer.id) ||
    (reservation.teamId !== null && viewer.managedTeamIds.includes(reservation.teamId))
  );
}
