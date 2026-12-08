import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { PendingController } from './pending.controller';
import { PendingService } from './pending.service';

@Module({ imports: [AuditModule], controllers: [PendingController], providers: [PendingService] })
export class PendingModule {}
