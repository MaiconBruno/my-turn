import { FitsBcrypt } from './validators';

export class ChangePasswordDto {
  @FitsBcrypt()
  newPassword!: string;
}
