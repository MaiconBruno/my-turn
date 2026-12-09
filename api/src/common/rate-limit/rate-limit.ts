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
export type RateLimitProfile = 'login' | 'forgot-password' | 'token' | 'invitation';

interface Rule {
  limit: number;
  seconds: number;
  tracker: string;
}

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

  /** Uma rota pode ter mais de um contador: o pedido só passa se nenhum deles estourou. */
  protected override async handleRequest(request: ThrottlerRequest): Promise<boolean> {
    for (const { limit, seconds, tracker } of this.rules(request.context)) {
      const ttl = seconds * 1000;
      await super.handleRequest({
        ...request,
        limit,
        ttl,
        blockDuration: ttl,
        getTracker: () => Promise.resolve(tracker),
      });
    }
    return true;
  }

  private rules(context: ExecutionContext): Rule[] {
    const config = this.config;
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const profile = this.reflector.get<RateLimitProfile | undefined>(
      RATE_LIMIT,
      context.getHandler(),
    );
    const address = String(request.ip);
    const email = String((request.body as { email?: unknown } | undefined)?.email)
      .trim()
      .toLowerCase();

    if (profile === 'login') {
      const seconds = config.get('THROTTLE_LOGIN_TTL_SECONDS', { infer: true });
      return [
        // Várias senhas na mesma conta, do mesmo lugar.
        {
          limit: config.get('THROTTLE_LOGIN_LIMIT', { infer: true }),
          seconds,
          tracker: `${address}:${email}`,
        },
        // Um lugar tentando várias contas. Alto, porque a empresa inteira sai pelo mesmo IP.
        {
          limit: config.get('THROTTLE_LOGIN_IP_LIMIT', { infer: true }),
          seconds,
          tracker: `ip:${address}`,
        },
        // Uma conta atacada de vários lugares. Acima do primeiro, para que um terceiro não
        // deixe alguém de fora com poucas tentativas.
        {
          limit: config.get('THROTTLE_LOGIN_EMAIL_LIMIT', { infer: true }),
          seconds,
          tracker: `email:${email}`,
        },
      ];
    }
    if (profile === 'forgot-password') {
      return [
        {
          limit: config.get('THROTTLE_FORGOT_PASSWORD_LIMIT', { infer: true }),
          seconds: config.get('THROTTLE_FORGOT_PASSWORD_TTL_SECONDS', { infer: true }),
          tracker: `${address}:${email}`,
        },
      ];
    }
    return [this.single(request, profile)];
  }

  private single(request: AuthenticatedRequest, profile: RateLimitProfile | undefined): Rule {
    const config = this.config;
    // Link de convite e de redefinição: por IP. Envio de convite: por quem envia (arquitetura 6.1).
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
