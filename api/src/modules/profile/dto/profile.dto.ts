import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../../common/errors/request-input';
import { FitsBcrypt } from '../../auth/dto/validators';

export class UpdateProfileDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;
}

export class ChangeOwnPasswordDto {
  @IsNotEmpty()
  @FitsBcrypt()
  currentPassword!: string;

  @FitsBcrypt()
  newPassword!: string;
}
