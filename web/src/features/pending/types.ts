export type PendingType = 'reservations' | 'transfers' | 'managerRequests';

export interface Pending {
  reservations: {
    id: string;
    resourceName: string;
    ownerName: string;
    teamName: string | null;
    startAt: string;
    endAt: string;
  }[];
  transfers: {
    id: string;
    userName: string;
    fromTeamName: string;
    toTeamName: string;
    requestedByName: string;
  }[];
  managerRequests: {
    id: string;
    type: 'handover' | 'join';
    teamName: string;
    fromManagerName: string;
    toManagerName: string;
  }[];
}
