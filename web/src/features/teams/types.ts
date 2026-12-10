export interface Person {
  id: string;
  name: string;
  email: string;
}

export interface TeamSummary {
  id: string;
  name: string;
  managerIds: string[];
  memberCount: number;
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
