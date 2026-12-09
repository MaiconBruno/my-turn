import { Body, Controller, Get, HttpCode, Patch, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '../../common/auth/decorators';
import { SessionService } from '../../common/auth/session.service';
import type { SessionUser } from '../../common/auth/types';
import { ChangeOwnPasswordDto, UpdateProfileDto } from './dto/profile.dto';
import { type Profile, ProfileService } from './profile.service';

/** UC33: cada um só enxerga e altera o próprio perfil. */
@Controller('profile')
export class ProfileController {
  constructor(
    private readonly profile: ProfileService,
    private readonly sessions: SessionService,
  ) {}

  @Get()
  read(@CurrentUser() user: SessionUser): Promise<Profile> {
    return this.profile.read(user.id);
  }

  @Patch()
  @HttpCode(204)
  update(@CurrentUser() user: SessionUser, @Body() body: UpdateProfileDto): Promise<void> {
    return this.profile.rename(user.id, body.name);
  }

  @Post('password')
  @HttpCode(204)
  async password(
    @CurrentUser() user: SessionUser,
    @Body() body: ChangeOwnPasswordDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const version = await this.profile.changePassword(
      user.id,
      body.currentPassword,
      body.newPassword,
    );
    await this.sessions.start(response, user.id, version);
  }
}
