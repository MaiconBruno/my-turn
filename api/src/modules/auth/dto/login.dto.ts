import { IsNotEmpty, MaxLength } from 'class-validator';
import { FitsBcrypt, IsEmailAddress } from './validators';

export class LoginDto {
  @IsEmailAddress()
  @MaxLength(254)
  email!: string;

  @IsNotEmpty()
  @FitsBcrypt()
  password!: string;
}
