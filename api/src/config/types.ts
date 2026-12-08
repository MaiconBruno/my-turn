import type { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from './env.validation';

/** `ConfigService` tipado: `config.get('API_PORT', { infer: true })` devolve `number`. */
export type AppConfigService = ConfigService<EnvironmentVariables, true>;
