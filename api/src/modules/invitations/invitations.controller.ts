import { Body, Controller, Get, HttpCode, Param, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser, Public, Roles } from '../../common/auth/decorators';
import { SessionService } from '../../common/auth/session.service';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import { RateLimit } from '../../common/rate-limit/rate-limit';
import { AcceptInvitationDto, CreateInvitationDto } from './dto/invitations.dto';
import { InvitationsService } from './invitations.service';
import { PageQueryDto } from '../../common/pagination/page-query.dto';

@Roles('admin', 'manager')
@Controller('invitations')
export class InvitationsController {
  constructor(private readonly invitations: InvitationsService) {}

  @Get()
  list(@CurrentUser() actor: SessionUser, @Query() query: PageQueryDto) {
    return this.invitations.listPending(actor, query.page);
  }

  @RateLimit('invitation')
  @Post()
  create(@CurrentUser() actor: SessionUser, @Body() body: CreateInvitationDto) {
    return this.invitations.create(actor.id, body);
  }

  @RateLimit('invitation')
  @Post(':id/resend')
  @HttpCode(200)
  resend(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.invitations.resend(actor.id, id);
  }

  @Post(':id/cancel')
  @HttpCode(204)
  cancel(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.invitations.cancel(actor, id);
  }
}

/** Lado do convidado, sem sessão (UC03). */
@Public()
@Controller('invitation-links')
export class InvitationLinksController {
  constructor(
    private readonly invitations: InvitationsService,
    private readonly sessions: SessionService,
  ) {}

  @RateLimit('token')
  @Get(':token')
  preview(@Param('token') token: string) {
    return this.invitations.preview(token);
  }

  @RateLimit('token')
  @Post(':token/accept')
  @HttpCode(200)
  async accept(
    @Param('token') token: string,
    @Body() body: AcceptInvitationDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionUser> {
    const { user, sessionVersion } = await this.invitations.accept(token, body.name, body.password);
    await this.sessions.start(response, user.id, sessionVersion);
    return user;
  }
}
