import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import { ListPendingDto, RefuseDto } from './dto/pending.dto';
import { PendingService } from './pending.service';

/** As rotas de decisão ficam nos grupos da arquitetura 4.2. */
@Roles('admin')
@Controller()
export class PendingController {
  constructor(private readonly pending: PendingService) {}

  @Get('pending')
  list(@Query() query: ListPendingDto) {
    return this.pending.list(query.type);
  }

  @Post('reservations/:id/approve')
  @HttpCode(204)
  approveReservation(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.pending.approveReservation(actor.id, id);
  }

  @Post('reservations/:id/refuse')
  @HttpCode(204)
  refuseReservation(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: RefuseDto,
  ) {
    return this.pending.refuseReservation(actor.id, id, body.reason);
  }

  @Post('team-transfers/:id/accept')
  @HttpCode(204)
  acceptTransfer(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.pending.decideTransfer({ actorId: actor.id, id, accept: true });
  }

  @Post('team-transfers/:id/refuse')
  @HttpCode(204)
  refuseTransfer(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: RefuseDto,
  ) {
    return this.pending.decideTransfer({
      actorId: actor.id,
      id,
      accept: false,
      reason: body.reason,
    });
  }

  @Post('team-manager-requests/:id/accept')
  @HttpCode(204)
  acceptManagerRequest(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.pending.decideManagerRequest({ actorId: actor.id, id, accept: true });
  }

  @Post('team-manager-requests/:id/refuse')
  @HttpCode(204)
  refuseManagerRequest(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: RefuseDto,
  ) {
    return this.pending.decideManagerRequest({
      actorId: actor.id,
      id,
      accept: false,
      reason: body.reason,
    });
  }
}
