import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import { ReservationFiltersDto } from '../reservations/dto/reservations.dto';
import { ListPendingDto, RefuseDto } from './dto/pending.dto';
import { PendingService } from './pending.service';

/** As rotas de decisão ficam nos grupos da arquitetura 4.2. O escopo é conferido no service. */
@Roles('admin', 'manager')
@Controller()
export class PendingController {
  constructor(private readonly pending: PendingService) {}

  @Get('pending/reservations')
  reservations(@CurrentUser() actor: SessionUser, @Query() query: ReservationFiltersDto) {
    return this.pending.reservations(actor, query);
  }

  @Get('pending/transfers')
  transfers(@CurrentUser() actor: SessionUser, @Query() query: ListPendingDto) {
    return this.pending.transfers(actor, query);
  }

  @Get('pending/manager-requests')
  managerRequests(@CurrentUser() actor: SessionUser, @Query() query: ListPendingDto) {
    return this.pending.managerRequests(actor, query);
  }

  @Post('reservations/:id/approve')
  @HttpCode(204)
  approveReservation(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.pending.approveReservation(actor, id);
  }

  @Post('reservations/:id/refuse')
  @HttpCode(204)
  refuseReservation(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: RefuseDto,
  ) {
    return this.pending.refuseReservation(actor, id, body.reason);
  }

  @Post('team-transfers/:id/accept')
  @HttpCode(204)
  acceptTransfer(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.pending.decideTransfer({ actor, id, accept: true });
  }

  @Post('team-transfers/:id/refuse')
  @HttpCode(204)
  refuseTransfer(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: RefuseDto,
  ) {
    return this.pending.decideTransfer({
      actor,
      id,
      accept: false,
      reason: body.reason,
    });
  }

  @Post('team-manager-requests/:id/accept')
  @HttpCode(204)
  acceptManagerRequest(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.pending.decideManagerRequest({ actor, id, accept: true });
  }

  @Post('team-manager-requests/:id/refuse')
  @HttpCode(204)
  refuseManagerRequest(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: RefuseDto,
  ) {
    return this.pending.decideManagerRequest({
      actor,
      id,
      accept: false,
      reason: body.reason,
    });
  }
}
