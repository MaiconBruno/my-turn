import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import { ManagerRequestDto, TransferRequestDto } from './dto/teams.dto';
import { ManagerRequestsService } from './manager-requests.service';
import { TeamTransfersService } from './team-transfers.service';
import { PageQueryDto } from '../../common/pagination/page-query.dto';

/** O admin move direto, sem pedido (RF10): pedir é só do gerente. */
@Roles('manager')
@Controller('team-transfers')
export class TeamTransfersController {
  constructor(private readonly transfers: TeamTransfersService) {}

  @Get()
  sent(@CurrentUser() actor: SessionUser, @Query() query: PageQueryDto) {
    return this.transfers.sent(actor.id, query.page);
  }

  @Get('candidates')
  candidates() {
    return this.transfers.candidates();
  }

  @Post()
  request(@CurrentUser() actor: SessionUser, @Body() body: TransferRequestDto) {
    return this.transfers.request(actor.id, body.userId, body.toTeamId);
  }

  @Roles('admin', 'manager')
  @Post(':id/cancel')
  @HttpCode(204)
  cancel(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.transfers.cancel(actor, id);
  }
}

@Roles('manager')
@Controller('team-manager-requests')
export class ManagerRequestsController {
  constructor(private readonly requests: ManagerRequestsService) {}

  @Get()
  sent(@CurrentUser() actor: SessionUser, @Query() query: PageQueryDto) {
    return this.requests.sent(actor.id, query.page);
  }

  @Get('candidates')
  candidates(@CurrentUser() actor: SessionUser) {
    return this.requests.candidates(actor.id);
  }

  @Post()
  create(@CurrentUser() actor: SessionUser, @Body() body: ManagerRequestDto) {
    return this.requests.create(actor.id, body);
  }
}
