import type { UserRole } from '@prisma/client';
import type { Request } from 'express';

/** Usuário da requisição, sempre lido do banco (ADR 0006). */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked: boolean;
  mustChangePassword: boolean;
}

/** Motivo para não haver sessão válida, guardado até o `AccessGuard` recusar. */
export type SessionError = 'NOT_AUTHENTICATED' | 'USER_ANONYMIZED' | 'SESSION_REVOKED';

export type AuthenticatedRequest = Request & { user?: SessionUser; sessionError?: SessionError };
