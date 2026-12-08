import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service';
import { IS_PUBLIC } from './decorators';
import { SessionService } from './session.service';
import type { AuthenticatedRequest, SessionError } from './types';

/**
 * Identifica quem chama, relendo o usuário no banco (ADR 0006). Não recusa nada: guarda o motivo
 * para o `AccessGuard`, que roda depois do limite de requisições. Assim, quem insiste sem sessão
 * válida também é limitado (arquitetura 6.1).
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    request.sessionError = await this.identify(request);
    return true;
  }

  private async identify(request: AuthenticatedRequest): Promise<SessionError | undefined> {
    const token = await this.sessions.read(request);
    if (!token) return 'NOT_AUTHENTICATED';

    const user = await this.prisma.user.findUnique({ where: { id: token.sub } });
    if (!user) return 'NOT_AUTHENTICATED';
    if (user.anonymizedAt) return 'USER_ANONYMIZED';
    if (user.sessionVersion !== token.sv) return 'SESSION_REVOKED';

    const { id, name, email, role, isBlocked, mustChangePassword } = user;
    request.user = { id, name, email, role, isBlocked, mustChangePassword };
    return undefined;
  }
}
