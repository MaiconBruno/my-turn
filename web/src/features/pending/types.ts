export type PendingType = 'reservations' | 'transfers' | 'managerRequests';

export interface PendingReservation {
  id: string;
  resourceName: string;
  ownerName: string;
  teamName: string | null;
  startAt: string;
  endAt: string;
}

export interface PendingTransfer {
  id: string;
  userName: string;
  fromTeamName: string;
  toTeamName: string;
  requestedByName: string;
}

export interface PendingManagerRequest {
  id: string;
  type: 'handover' | 'join';
  teamName: string;
  fromManagerName: string;
  toManagerName: string;
}
