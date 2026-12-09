export interface Profile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'collaborator';
  isBlocked: boolean;
  teamName: string | null;
}
