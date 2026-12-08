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

@Roles('admin')
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resources: ResourcesService) {}

  @Get()
  list(@Query() query: ListResourcesDto) {
    return this.resources.list(query.category);
  }

  @Post()
  create(@CurrentUser() actor: SessionUser, @Body() body: CreateResourceDto) {
    return this.resources.create(actor.id, body);
  }

  @Post(':id/update-preview')
  @HttpCode(200)
  updatePreview(@IdParam() id: string, @Body() body: ResourceFieldsDto) {
    return this.resources.updatePreview(id, body);
  }

  @Patch(':id')
  update(
    @CurrentUser() actor: SessionUser,
    @IdParam() id: string,
    @Body() body: UpdateResourceDto,
  ) {
    return this.resources.update(actor.id, id, body);
  }

  @Get(':id/deactivate-preview')
  deactivatePreview(@IdParam() id: string) {
    return this.resources.deactivatePreview(id);
  }

  @Post(':id/deactivate')
  @HttpCode(200)
  deactivate(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.resources.deactivate(actor.id, id);
  }

  @Post(':id/reactivate')
  @HttpCode(204)
  reactivate(@CurrentUser() actor: SessionUser, @IdParam() id: string) {
    return this.resources.reactivate(actor.id, id);
  }
}
