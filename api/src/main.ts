import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { setupApiDocs } from './app.docs';
import { setupApp } from './app.setup';
import { JsonLogger } from './common/logging/json-logger';
import type { AppConfigService } from './config/types';

async function bootstrap(): Promise<void> {
  // Logger em JSON desde a primeira linha, inclusive no erro de variável de ambiente (RNF29).
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new JsonLogger(),
  });
  // Depois de validar o ambiente, passa a valer o LOG_LEVEL configurado.
  app.useLogger(app.get(JsonLogger));
  const config = app.get<AppConfigService>(ConfigService);

  setupApp(app);
  setupApiDocs(app, config.get('NODE_ENV', { infer: true }));
  app.enableShutdownHooks();
  await app.listen(
    config.get('API_PORT', { infer: true }),
    config.get('API_HOST', { infer: true }),
  );
}

void bootstrap();
