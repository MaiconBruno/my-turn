import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import type { AppConfigService } from '../../config/types';
import { RateLimitGuard } from '../rate-limit/rate-limit';
import { SessionGuard } from './session.guard';
import { SESSION_SECONDS, SessionService } from './session.service';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: AppConfigService) => ({
        secret: config.get('JWT_SECRET', { infer: true }),
        signOptions: { expiresIn: SESSION_SECONDS },
      }),
    }),
    // O limite e a janela de cada rota são calculados no RateLimitGuard.
    ThrottlerModule.forRoot([{ limit: 1, ttl: 1000 }]),
  ],
  providers: [
    SessionService,
    // A ordem importa: a sessão vem antes, para o limite poder contar por usuário.
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: RateLimitGuard },
  ],
  exports: [SessionService],
})
export class AuthGuardsModule {}
