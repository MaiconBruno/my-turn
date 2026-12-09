import { Injectable } from '@nestjs/common';
import type { SessionUser } from '../../common/auth/types';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { cancelReservation } from './commands/cancel-reservation';
import { createReservation } from './commands/create-reservation';
import { leaveReservation } from './commands/leave-reservation';
import { setParticipants } from './commands/set-participants';
import { updateReservation } from './commands/update-reservation';
import type { CreateReservationDto, UpdateReservationDto } from './dto/reservations.dto';
import { resourceAgenda } from './queries/agenda';
import {
  myReservations,
  reservationDetail,
  type ReservationScope,
  searchPeople,
  teamReservations,
} from './queries/listings';
import { resourceOccupancy } from './queries/occupancy';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  create(actor: SessionUser, input: CreateReservationDto) {
    return createReservation(this.prisma, this.audit, actor, input);
  }

  update(actor: SessionUser, id: string, input: UpdateReservationDto) {
    return updateReservation(this.prisma, this.audit, actor, id, input);
  }

  cancel(actor: SessionUser, id: string, reason?: string) {
    return cancelReservation(this.prisma, this.audit, actor, id, reason || undefined);
  }

  setParticipants(actor: SessionUser, id: string, participantIds: string[], version: number) {
    return setParticipants(this.prisma, this.audit, actor, id, participantIds, version);
  }

  leave(actor: SessionUser, id: string) {
    return leaveReservation(this.prisma, this.audit, actor, id);
  }

  mine(actor: SessionUser, scope: ReservationScope = 'upcoming') {
    return myReservations(this.prisma, actor, scope);
  }

  team(actor: SessionUser, scope: ReservationScope = 'upcoming', teamId?: string) {
    return teamReservations(this.prisma, actor, scope, teamId);
  }

  detail(actor: SessionUser, id: string) {
    return reservationDetail(this.prisma, actor, id);
  }

  people(actor: SessionUser, q?: string) {
    return searchPeople(this.prisma, actor, q);
  }

  agenda(actor: SessionUser, resourceId: string, from: string, to: string) {
    return resourceAgenda(this.prisma, actor, resourceId, from, to);
  }

  occupancy(actor: SessionUser, resourceId: string, date: string) {
    return resourceOccupancy(this.prisma, actor, resourceId, date);
  }
}
