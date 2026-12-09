import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { ManagerRequestsService } from './manager-requests.service';
import { ManagerRequestsController, TeamTransfersController } from './team-requests.controller';
import { TeamTransfersService } from './team-transfers.service';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';

@Module({
  imports: [AuditModule],
  controllers: [TeamsController, TeamTransfersController, ManagerRequestsController],
  providers: [TeamsService, TeamTransfersService, ManagerRequestsService],
})
export class TeamsModule {}
