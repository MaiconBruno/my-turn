import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BusinessRuleError } from '../errors/business-rule.error';
import { PrismaService } from '../prisma/prisma.service';
import { ALLOW_PASSWORD_CHANGE, IS_PUBLIC, ROLES } from './decorators';
import { SessionService } from './session.service';
import type { AuthenticatedRequest } from './types';

/**
 * Confere a sessão, relê o usuário no banco e aplica a troca obrigatória (RF47) e o nível da
 * rota. Toda rota exige sessão, a menos que seja marcada com `@Public()`.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.metadata(IS_PUBLIC, context)) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = await this.sessions.read(request);
    if (!token) throw new BusinessRuleError('NOT_AUTHENTICATED');

    const user = await this.prisma.user.findUnique({ where: { id: token.sub } });
    if (!user) throw new BusinessRuleError('NOT_AUTHENTICATED');
    if (user.anonymizedAt) throw new BusinessRuleError('USER_ANONYMIZED');
    if (user.sessionVersion !== token.sv) throw new BusinessRuleError('SESSION_REVOKED');

    const { id, name, email, role, isBlocked, mustChangePassword } = user;
    request.user = { id, name, email, role, isBlocked, mustChangePassword };

    if (mustChangePassword && !this.metadata(ALLOW_PASSWORD_CHANGE, context)) {
      throw new BusinessRuleError('PASSWORD_CHANGE_REQUIRED');
    }
    const roles = this.metadata(ROLES, context) as string[] | undefined;
    if (roles && !roles.includes(role)) throw new BusinessRuleError('FORBIDDEN_ROLE');
    return true;
  }

  private metadata(key: string, context: ExecutionContext): unknown {
    return this.reflector.getAllAndOverride<unknown>(key, [
      context.getHandler(),
      context.getClass(),
    ]);
  }
}
