import { IsString, MaxLength } from 'class-validator';

export class ChangePasswordDto {
  // 72 é o limite do bcrypt: o que passar disso seria ignorado em silêncio.
  @IsString()
  @MaxLength(72)
  newPassword!: string;
}
