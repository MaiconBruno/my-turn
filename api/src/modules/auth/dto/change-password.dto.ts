import { IsByteLength, IsString } from 'class-validator';

export class ChangePasswordDto {
  // 72 bytes é o limite do bcrypt: o que passar disso seria ignorado em silêncio.
  @IsString()
  @IsByteLength(0, 72)
  newPassword!: string;
}
