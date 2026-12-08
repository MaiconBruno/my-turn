import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';

/** Ajustes do HTTP comuns à subida real e aos testes de integração. */
export function setupApp(app: NestExpressApplication): void {
  app.setGlobalPrefix('api');
  // Um proxy à frente (Nginx): o IP real e o protocolo vêm dele (arquitetura 6.1).
  app.set('trust proxy', 1);
  app.use(cookieParser());
}
