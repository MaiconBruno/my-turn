export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'collaborator';
  isBlocked: boolean;
  mustChangePassword: boolean;
}
