import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AllowPasswordChange, CurrentUser, Public } from '../../common/auth/decorators';
import { SessionService } from '../../common/auth/session.service';
import type { SessionUser } from '../../common/auth/types';
import { RateLimit } from '../../common/rate-limit/rate-limit';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
  ) {}

  @Public()
  @RateLimit('login')
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionUser> {
    const { user, sessionVersion } = await this.auth.login(body.email, body.password);
    await this.sessions.start(response, user.id, sessionVersion);
    return user;
  }

  /** Sem sessão obrigatória: sair sempre limpa o cookie, mesmo o vencido. */
  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response): void {
    this.sessions.end(response);
  }

  @AllowPasswordChange()
  @Get('me')
  me(@CurrentUser() user: SessionUser): SessionUser {
    return user;
  }

  @AllowPasswordChange()
  @Post('change-required-password')
  @HttpCode(200)
  async changeRequiredPassword(
    @CurrentUser() current: SessionUser,
    @Body() body: ChangePasswordDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionUser> {
    const { user, sessionVersion } = await this.auth.changeRequiredPassword(
      current.id,
      body.newPassword,
    );
    await this.sessions.start(response, user.id, sessionVersion);
    return user;
  }
}
