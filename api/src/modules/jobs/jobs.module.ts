import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AuditModule } from '../audit/audit.module';
import { AutoCancelJob } from './auto-cancel.job';

@Module({
  imports: [ScheduleModule.forRoot(), AuditModule],
  providers: [AutoCancelJob],
})
export class JobsModule {}
