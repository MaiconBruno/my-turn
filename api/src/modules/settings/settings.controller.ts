import { Body, Controller, Get, HttpCode, Post, Put } from '@nestjs/common';
import { CurrentUser, Roles } from '../../common/auth/decorators';
import type { SessionUser } from '../../common/auth/types';
import { BusinessHoursDto, CategoryRulesDto } from './dto/settings.dto';
import { SettingsService } from './settings.service';

@Roles('admin')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  read() {
    return this.settings.read();
  }

  @Post('business-hours/preview')
  @HttpCode(200)
  previewHours(@Body() body: BusinessHoursDto) {
    return this.settings.previewHours(body.days);
  }

  @Put('business-hours')
  updateHours(@CurrentUser() actor: SessionUser, @Body() body: BusinessHoursDto) {
    return this.settings.updateHours(actor.id, body.days, body.confirmImpact);
  }

  @Put('category-rules')
  @HttpCode(204)
  updateRules(@CurrentUser() actor: SessionUser, @Body() body: CategoryRulesDto) {
    return this.settings.updateRules(actor.id, body.rules);
  }
}
