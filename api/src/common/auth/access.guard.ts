import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BusinessRuleError } from '../errors/business-rule.error';
import { ALLOW_PASSWORD_CHANGE, IS_PUBLIC, ROLES } from './decorators';
import type { AuthenticatedRequest } from './types';

/**
 * Exige a sessão que o `SessionGuard` identificou e aplica a troca obrigatória (RF47) e o nível
 * da rota. Toda rota exige sessão, a menos que seja marcada com `@Public()`.
 */
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (this.metadata(IS_PUBLIC, context)) return true;

    const { user, sessionError } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user) throw new BusinessRuleError(sessionError ?? 'NOT_AUTHENTICATED');

    if (user.mustChangePassword && !this.metadata(ALLOW_PASSWORD_CHANGE, context)) {
      throw new BusinessRuleError('PASSWORD_CHANGE_REQUIRED');
    }
    const roles = this.metadata(ROLES, context) as string[] | undefined;
    if (roles && !roles.includes(user.role)) throw new BusinessRuleError('FORBIDDEN_ROLE');
    return true;
  }

  private metadata(key: string, context: ExecutionContext): unknown {
    return this.reflector.getAllAndOverride<unknown>(key, [
      context.getHandler(),
      context.getClass(),
    ]);
  }
}
