import { Body, Controller, Get, HttpCode, Patch, Post, Put, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import { AddMemberDto, CreateTeamDto, ManagersDto, TeamNameDto } from './dto/teams.dto';
import { TeamsService } from './teams.service';
import { PageQueryDto } from '../../common/pagination/page-query.dto';

@Roles('admin', 'manager')
@Controller('teams')
export class TeamsController {
  constructor(private readonly teams: TeamsService) {}

  @Get()
  list(@CurrentUser() actor: SessionUser, @Query() query: PageQueryDto) {
    return this.teams.list(actor, query.page);
  }

  @Get('options')
  options(@CurrentUser() actor: SessionUser) {
    return this.teams.options(actor);
  }

  @Get('directory')
  directory() {
    return this.teams.directory();
  }

  @Get(':id')
  detail(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.teams.detail(actor, id);
  }

  @Get(':id/managers')
  managers(@CurrentUser() actor: SessionUser, @IdParam() id: string, @Query() query: PageQueryDto) {
    return this.teams.managers(actor, id, query.page);
  }

  @Get(':id/members')
  members(@CurrentUser() actor: SessionUser, @IdParam() id: string, @Query() query: PageQueryDto) {
    return this.teams.members(actor, id, query.page);
  }

  @Post()
  create(@CurrentUser() actor: SessionUser, @Body() body: CreateTeamDto) {
    return this.teams.create(actor.id, body.name, body.managerIds);
  }

  @Patch(':id')
  @HttpCode(204)
  rename(@CurrentUser() actor: SessionUser, @IdParam() id: string, @Body() body: TeamNameDto) {
    return this.teams.rename(actor.id, id, body.name);
  }

  @Roles('admin')
  @Put(':id/managers')
  @HttpCode(204)
  setManagers(@CurrentUser() actor: SessionUser, @IdParam() id: string, @Body() body: ManagersDto) {
    return this.teams.setManagers(actor.id, id, body.managerIds);
  }

  @Post(':id/members')
  @HttpCode(204)
  addMember(@CurrentUser() actor: SessionUser, @IdParam() id: string, @Body() body: AddMemberDto) {
    return this.teams.addMember(actor.id, id, body.userId);
  }

  @Roles('admin')
  @Post(':id/members/:userId/remove')
  @HttpCode(204)
  removeMember(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @IdParam('userId') userId: string,
  ) {
    return this.teams.removeMember(actor.id, id, userId);
  }
}
