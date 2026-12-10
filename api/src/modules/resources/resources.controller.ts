import { Body, Controller, Get, HttpCode, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { IdParam } from '../../common/errors/request-input';
import {
  CreateResourceDto,
  ListResourcesDto,
  ResourceFieldsDto,
  UpdateResourceDto,
} from './dto/resources.dto';
import { ResourcesService } from './resources.service';

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resources: ResourcesService) {}

  @Get()
  list(@CurrentUser() actor: SessionUser, @Query() query: ListResourcesDto) {
    return this.resources.list(actor, query.category, query.page);
  }

  /** Conjunto completo para seletores e cartões de categoria (RNF35). */
  @Get('options')
  options(@CurrentUser() actor: SessionUser) {
    return this.resources.options(actor);
  }

  @Get(':id')
  detail(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.resources.detail(actor, id);
  }

  @Roles('admin')
  @Post()
  create(@CurrentUser() actor: SessionUser, @Body() body: CreateResourceDto) {
    return this.resources.create(actor.id, body);
  }

  @Roles('admin')
  @Post(':id/update-preview')
  @HttpCode(200)
  updatePreview(@IdParam() id: string, @Body() body: ResourceFieldsDto) {
    return this.resources.updatePreview(id, body);
  }

  @Roles('admin')
  @Patch(':id')
  update(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: UpdateResourceDto,
  ) {
    return this.resources.update(actor.id, id, body);
  }

  @Roles('admin')
  @Get(':id/deactivate-preview')
  deactivatePreview(@IdParam() id: string) {
    return this.resources.deactivatePreview(id);
  }

  @Roles('admin')
  @Post(':id/deactivate')
  @HttpCode(200)
  deactivate(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.resources.deactivate(actor.id, id);
  }

  @Roles('admin')
  @Post(':id/reactivate')
  @HttpCode(204)
  reactivate(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.resources.reactivate(actor.id, id);
  }
}
