import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import type { AppConfigService } from './config/types';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get<AppConfigService>(ConfigService);

  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(config.get('API_PORT', { infer: true }), '0.0.0.0');
}

void bootstrap();
