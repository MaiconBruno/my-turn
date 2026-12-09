import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { Public } from '../../common/auth/decorators';
import { RateLimit } from '../../common/rate-limit/rate-limit';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { PasswordResetService } from './password-reset.service';

/** UC24, sem sessão. */
@Public()
@Controller('auth')
export class PasswordResetController {
  constructor(private readonly resets: PasswordResetService) {}

  @RateLimit('forgot-password')
  @Post('forgot-password')
  @HttpCode(204)
  forgot(@Body() body: ForgotPasswordDto): Promise<void> {
    return this.resets.request(body.email);
  }

  @RateLimit('token')
  @Get('reset-password/:token')
  @HttpCode(204)
  check(@Param('token') token: string): Promise<void> {
    return this.resets.check(token);
  }

  @RateLimit('token')
  @Post('reset-password/:token')
  @HttpCode(204)
  reset(@Param('token') token: string, @Body() body: ChangePasswordDto): Promise<void> {
    return this.resets.reset(token, body.newPassword);
  }
}
