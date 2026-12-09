import { Body, Controller, Get, HttpCode, Patch, Post, Put, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import {
  AgendaQueryDto,
  CancelReservationDto,
  CreateReservationDto,
  ListReservationsDto,
  OccupancyQueryDto,
  PeopleQueryDto,
  SetParticipantsDto,
  UpdateReservationDto,
} from './dto/reservations.dto';
import { ReservationsService } from './reservations.service';

/** Aprovar e recusar ficam no módulo de pendências. */
@Controller()
export class ReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  @Get('resources/:id/agenda')
  agenda(@CurrentUser() actor: SessionUser, @IdParam() id: string, @Query() query: AgendaQueryDto) {
    return this.reservations.agenda(actor, id, query.from, query.to);
  }

  @Get('resources/:id/occupancy')
  occupancy(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Query() query: OccupancyQueryDto,
  ) {
    return this.reservations.occupancy(actor, id, query.date);
  }

  @Post('reservations')
  create(@CurrentUser() actor: SessionUser, @Body() body: CreateReservationDto) {
    return this.reservations.create(actor, body);
  }

  @Get('reservations/mine')
  mine(@CurrentUser() actor: SessionUser, @Query() query: ListReservationsDto) {
    return this.reservations.mine(actor, query.scope);
  }

  @Roles('admin', 'manager')
  @Get('reservations/team')
  team(@CurrentUser() actor: SessionUser, @Query() query: ListReservationsDto) {
    return this.reservations.team(actor, query.scope, query.teamId);
  }

  @Get('reservations/people')
  people(@CurrentUser() actor: SessionUser, @Query() query: PeopleQueryDto) {
    return this.reservations.people(actor, query.q);
  }

  @Get('reservations/:id')
  detail(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.reservations.detail(actor, id);
  }

  @Patch('reservations/:id')
  update(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: UpdateReservationDto,
  ) {
    return this.reservations.update(actor, id, body);
  }

  @Post('reservations/:id/cancel')
  @HttpCode(204)
  cancel(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: CancelReservationDto,
  ) {
    return this.reservations.cancel(actor, id, body.reason);
  }

  @Put('reservations/:id/participants')
  @HttpCode(204)
  setParticipants(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: SetParticipantsDto,
  ) {
    return this.reservations.setParticipants(actor, id, body.participantIds, body.version);
  }

  @Post('reservations/:id/leave')
  @HttpCode(204)
  leave(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.reservations.leave(actor, id);
  }
}
