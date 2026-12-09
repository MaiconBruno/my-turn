import { MaxLength } from 'class-validator';
import { IsEmailAddress } from './validators';

export class ForgotPasswordDto {
  @IsEmailAddress()
  @MaxLength(254)
  email!: string;
}
