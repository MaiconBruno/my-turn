export interface Person {
  id: string;
  name: string;
  email: string;
}

export interface Team {
  id: string;
  name: string;
  managers: Person[];
  members: Person[];
}

export interface Named {
  id: string;
  name: string;
}

export interface TransferCandidate extends Named {
  team: Named;
}

export interface SentTransfer {
  id: string;
  userName: string;
  fromTeamName: string;
  toTeamName: string;
}

export interface SentManagerRequest {
  id: string;
  type: 'handover' | 'join';
  teamName: string;
  toManagerName: string;
}
