import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfigService } from '../../config/types';
import { JsonLogger } from './json-logger';
import { RequestIdMiddleware } from './request-id.middleware';

@Global()
@Module({
  providers: [
    {
      provide: JsonLogger,
      inject: [ConfigService],
      useFactory: (config: AppConfigService) =>
        new JsonLogger(config.get('LOG_LEVEL', { infer: true })),
    },
    RequestIdMiddleware,
  ],
  exports: [JsonLogger, RequestIdMiddleware],
})
export class LoggingModule {}
