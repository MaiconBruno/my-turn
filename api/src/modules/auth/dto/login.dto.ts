import { IsByteLength, IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsEmail({ require_tld: false })
  @MaxLength(254)
  email!: string;

  @IsString()
  @IsNotEmpty()
  @IsByteLength(0, 72)
  password!: string;
}
