import { Module } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AuditModule } from '../../modules/audit/audit.module';
import { ErrorFilter } from './error.filter';
import { createValidationPipe } from './validation.pipe';

@Module({
  imports: [AuditModule],
  providers: [
    { provide: APP_FILTER, useClass: ErrorFilter },
    { provide: APP_PIPE, useFactory: createValidationPipe },
  ],
})
export class ErrorsModule {}
