import { type ExecutionContext, Inject, Injectable, SetMetadata } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import {
  InjectThrottlerOptions,
  InjectThrottlerStorage,
  ThrottlerException,
  ThrottlerGuard,
  type ThrottlerModuleOptions,
  type ThrottlerRequest,
  type ThrottlerStorage,
} from '@nestjs/throttler';
import type { AppConfigService } from '../../config/types';
import type { AuthenticatedRequest } from '../auth/types';
import { JsonLogger } from '../logging/json-logger';
import { maskEmail } from '../privacy/mask-email';

export const RATE_LIMIT = 'rate-limit:profile';

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Rotas com limite próprio. As demais usam o de usuário logado ou o de IP. */
export type RateLimitProfile = 'login' | 'forgot-password' | 'token' | 'invitation';

interface Rule {
  limit: number;
  seconds: number;
  tracker: string;
  /** Qual contador da rota estourou, para o log técnico (ex.: `ip+email`). */
  scope?: string;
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
    private readonly techLog: JsonLogger,
  ) {
    super(options, storage, reflector);
  }

  /** Uma rota pode ter mais de um contador: o pedido só passa se nenhum deles estourou. */
  protected override async handleRequest(request: ThrottlerRequest): Promise<boolean> {
    const http = request.context.switchToHttp().getRequest<AuthenticatedRequest>();
    const profile = this.reflector.get<RateLimitProfile | undefined>(
      RATE_LIMIT,
      request.context.getHandler(),
    );
    for (const rule of this.rules(request.context)) {
      const ttl = rule.seconds * 1000;
      try {
        await super.handleRequest({
          ...request,
          limit: rule.limit,
          ttl,
          blockDuration: ttl,
          getTracker: () => Promise.resolve(rule.tracker),
        });
      } catch (error) {
        if (error instanceof ThrottlerException) {
          this.logExceeded(http, profile, rule);
        }
        throw error;
      }
    }
    return true;
  }

  /**
   * Log técnico do estouro (RNF29). Guarda o escopo, o limite e o e-mail mascarado (RNF30).
   * Senha, token e corpo do pedido nunca entram aqui.
   */
  private logExceeded(
    request: AuthenticatedRequest,
    profile: RateLimitProfile | undefined,
    rule: Rule,
  ): void {
    const body = request.body as { email?: unknown } | undefined;
    // Só o que tem formato de e-mail é mascarado e gravado; outro texto no campo vira `***`,
    // para uma senha digitada no lugar errado não aparecer no log.
    const typed = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : undefined;
    const email =
      typed === undefined ? undefined : EMAIL_SHAPE.test(typed) ? maskEmail(typed) : '***';
    this.techLog.warn(
      {
        message: 'rate limit exceeded',
        profile,
        scope: rule.scope ?? 'default',
        limit: rule.limit,
        seconds: rule.seconds,
        ip: String(request.ip),
        email,
      },
      'RateLimit',
    );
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
          scope: 'ip+email',
        },
        // Um lugar tentando várias contas. Alto, porque a empresa inteira sai pelo mesmo IP.
        {
          limit: config.get('THROTTLE_LOGIN_IP_LIMIT', { infer: true }),
          seconds,
          tracker: `ip:${address}`,
          scope: 'ip',
        },
        // Uma conta atacada de vários lugares. Acima do primeiro, para que um terceiro não
        // deixe alguém de fora com poucas tentativas.
        {
          limit: config.get('THROTTLE_LOGIN_EMAIL_LIMIT', { infer: true }),
          seconds,
          tracker: `email:${email}`,
          scope: 'email',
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
