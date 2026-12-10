import { Body, Controller, Get, HttpCode, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import { ChangeRoleDto, ListUsersDto } from './dto/users.dto';
import { UsersService } from './users.service';

@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Roles('admin', 'manager')
  @Get()
  list(@CurrentUser() actor: SessionUser, @Query() query: ListUsersDto) {
    return this.users.list(actor, query.teamId, query.page);
  }

  /** Conjunto completo e enxuto para os seletores (RNF35). */
  @Roles('admin', 'manager')
  @Get('options')
  options(@CurrentUser() actor: SessionUser, @Query() query: ListUsersDto) {
    return this.users.options(actor, query.teamId);
  }

  @Patch(':id/role')
  @HttpCode(204)
  changeRole(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: ChangeRoleDto,
  ) {
    return this.users.changeRole(actor.id, id, body.role);
  }

  @Get(':id/block-preview')
  blockPreview(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.users.blockPreview(actor.id, id);
  }

  @Post(':id/block')
  @HttpCode(200)
  block(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.users.block(actor.id, id);
  }

  @Post(':id/unblock')
  @HttpCode(204)
  unblock(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.users.unblock(actor.id, id);
  }

  @Get(':id/anonymize-preview')
  anonymizePreview(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.users.anonymizePreview(actor.id, id);
  }

  @Post(':id/anonymize')
  @HttpCode(200)
  anonymize(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.users.anonymize(actor.id, id);
  }
}
