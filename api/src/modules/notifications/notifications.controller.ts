import { Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import { ListNotificationsDto } from './dto/notifications.dto';
import { NotificationsService } from './notifications.service';

/** UC22: cada pessoa só enxerga e marca os próprios avisos. */
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@CurrentUser() actor: SessionUser, @Query() query: ListNotificationsDto) {
    return this.notifications.list(actor.id, query.limit);
  }

  @Get('summary')
  summary(@CurrentUser() actor: SessionUser) {
    return this.notifications.summary(actor.id);
  }

  @Post('read-all')
  @HttpCode(204)
  markAllRead(@CurrentUser() actor: SessionUser) {
    return this.notifications.markAllRead(actor.id);
  }

  @Post(':id/read')
  @HttpCode(204)
  markRead(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.notifications.markRead(actor.id, id);
  }
}
