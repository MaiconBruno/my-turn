import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import type { AppConfigService } from '../../config/types';
import { BusinessRuleError } from '../errors/business-rule.error';

const READS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Recusa escrita pedida por outra origem (CSRF). Vale também para login e logout, que não têm
 * sessão para o `SameSite=Lax` proteger. O navegador informa a origem em `Sec-Fetch-Site`; sem
 * ele (HTTP fora de localhost), em `Origin`, comparado com `APP_URL`.
 */
@Injectable()
export class OriginGuard implements CanActivate {
  constructor(@Inject(ConfigService) private readonly config: AppConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const { method, headers } = context.switchToHttp().getRequest<Request>();
    if (READS.has(method) || this.isOwnOrigin(headers)) return true;
    throw new BusinessRuleError('FORBIDDEN_ROLE');
  }

  private isOwnOrigin(headers: Request['headers']): boolean {
    const site = headers['sec-fetch-site'];
    if (site) return site === 'same-origin' || site === 'none';
    // Sem nenhum dos dois cabeçalhos não é um navegador, e não há cookie alheio em jogo.
    if (!headers.origin) return true;
    return headers.origin === new URL(this.config.get('APP_URL', { infer: true })).origin;
  }
}
