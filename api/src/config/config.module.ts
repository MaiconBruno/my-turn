import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './env.validation';

/**
 * Configuração global. No Docker as variáveis vêm do `docker-compose.yml`; rodando no host,
 * do `.env` da raiz do repositório.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['../.env'],
      validate: validateEnv,
    }),
  ],
})
export class AppConfigModule {}
