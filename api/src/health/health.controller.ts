import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../common/auth/decorators';

export interface HealthStatus {
  status: 'ok';
}

/** Responde se a API está no ar. Usado pelo healthcheck do Docker e pelo E2E. */
@Public()
@SkipThrottle()
@Controller('health')
export class HealthController {
  @Get()
  check(): HealthStatus {
    return { status: 'ok' };
  }
}
