import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { UserRole } from '@prisma/client';
import type { AuthenticatedRequest, SessionUser } from './types';

export const IS_PUBLIC = 'auth:public';
export const ALLOW_PASSWORD_CHANGE = 'auth:allow-password-change';
export const ROLES = 'auth:roles';

/** Rota sem sessão. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Rota que funciona mesmo com troca de senha obrigatória pendente (RF47). */
export const AllowPasswordChange = () => SetMetadata(ALLOW_PASSWORD_CHANGE, true);

/** Níveis aceitos na rota. O escopo de equipe é conferido no service (RNF02). */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES, roles);

export function currentUserFrom(
  _data: unknown,
  context: ExecutionContext,
): SessionUser | undefined {
  return context.switchToHttp().getRequest<AuthenticatedRequest>().user;
}

export const CurrentUser = createParamDecorator(currentUserFrom);
