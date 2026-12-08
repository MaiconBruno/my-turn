import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { JsonLogger } from './common/logging/json-logger';
import type { AppConfigService } from './config/types';

async function bootstrap(): Promise<void> {
  // Logger em JSON desde a primeira linha, inclusive no erro de variável de ambiente (RNF29).
  const app = await NestFactory.create(AppModule, { logger: new JsonLogger() });
  // Depois de validar o ambiente, passa a valer o LOG_LEVEL configurado.
  app.useLogger(app.get(JsonLogger));
  const config = app.get<AppConfigService>(ConfigService);

  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(config.get('API_PORT', { infer: true }), '0.0.0.0');
}

void bootstrap();
