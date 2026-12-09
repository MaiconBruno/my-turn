import { type ExecutionContext, Inject, Injectable, SetMetadata } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import {
  InjectThrottlerOptions,
  InjectThrottlerStorage,
  ThrottlerGuard,
  type ThrottlerModuleOptions,
  type ThrottlerRequest,
  type ThrottlerStorage,
} from '@nestjs/throttler';
import type { AppConfigService } from '../../config/types';
import type { AuthenticatedRequest } from '../auth/types';

export const RATE_LIMIT = 'rate-limit:profile';

/** Rotas com limite próprio. As demais usam o de usuário logado ou o de IP. */
export type RateLimitProfile = 'login' | 'token' | 'invitation';

export const RateLimit = (profile: RateLimitProfile) => SetMetadata(RATE_LIMIT, profile);

/** Limites da arquitetura 6.1, com os valores vindos do ambiente. */
@Injectable()
export class RateLimitGuard extends ThrottlerGuard {
  constructor(
    @InjectThrottlerOptions() options: ThrottlerModuleOptions,
    @InjectThrottlerStorage() storage: ThrottlerStorage,
    reflector: Reflector,
    @Inject(ConfigService) private readonly config: AppConfigService,
  ) {
    super(options, storage, reflector);
  }

  protected override handleRequest(request: ThrottlerRequest): Promise<boolean> {
    const { limit, seconds, tracker } = this.rule(request.context);
    const ttl = seconds * 1000;
    return super.handleRequest({
      ...request,
      limit,
      ttl,
      blockDuration: ttl,
      getTracker: () => Promise.resolve(tracker),
    });
  }

  private rule(context: ExecutionContext): { limit: number; seconds: number; tracker: string } {
    const config = this.config;
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const profile = this.reflector.get<RateLimitProfile | undefined>(
      RATE_LIMIT,
      context.getHandler(),
    );

    if (profile === 'login') {
      // Chave IP + e-mail informado (tabela da arquitetura 6.1).
      const email = (request.body as { email?: unknown } | undefined)?.email;
      return {
        limit: config.get('THROTTLE_LOGIN_LIMIT', { infer: true }),
        seconds: config.get('THROTTLE_LOGIN_TTL_SECONDS', { infer: true }),
        tracker: `${request.ip}:${String(email).trim().toLowerCase()}`,
      };
    }
    // Link de convite: por IP. Envio de convite: por quem envia (arquitetura 6.1).
    if (profile === 'token') {
      return {
        limit: config.get('THROTTLE_TOKEN_LIMIT', { infer: true }),
        seconds: config.get('THROTTLE_TOKEN_TTL_SECONDS', { infer: true }),
        tracker: String(request.ip),
      };
    }
    if (profile === 'invitation') {
      return {
        limit: config.get('THROTTLE_INVITATION_LIMIT', { infer: true }),
        seconds: config.get('THROTTLE_INVITATION_TTL_SECONDS', { infer: true }),
        tracker: request.user?.id ?? String(request.ip),
      };
    }
    if (request.user) {
      return {
        limit: config.get('THROTTLE_AUTHENTICATED_LIMIT', { infer: true }),
        seconds: config.get('THROTTLE_AUTHENTICATED_TTL_SECONDS', { infer: true }),
        tracker: request.user.id,
      };
    }
    return {
      limit: config.get('THROTTLE_PUBLIC_LIMIT', { infer: true }),
      seconds: config.get('THROTTLE_PUBLIC_TTL_SECONDS', { infer: true }),
      tracker: String(request.ip),
    };
  }
}
