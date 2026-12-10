export type Role = 'admin' | 'manager' | 'collaborator';

export interface Named {
  id: string;
  name: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isBlocked: boolean;
  isAnonymized: boolean;
  team: Named | null;
  managedTeams: Named[];
}

/** Linha de seletor: sem e-mail (RNF35). */
export type UserOption = Pick<User, 'id' | 'name' | 'role' | 'isBlocked' | 'isAnonymized' | 'team'>;

export interface Invitation {
  id: string;
  email: string;
  role: Role;
  teamName: string | null;
  expiresAt: string;
  isExpired: boolean;
}

export interface SentInvitation {
  id: string;
  emailSent: boolean;
}
