import { IsIn, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { Trim } from '../../../common/errors/request-input';
import { FitsBcrypt, IsEmailAddress } from '../../auth/dto/validators';

export class CreateInvitationDto {
  @Trim()
  @IsEmailAddress()
  @MaxLength(254)
  email!: string;

  @IsIn(['manager', 'collaborator'])
  role!: 'manager' | 'collaborator';

  @IsOptional()
  @IsUUID()
  teamId?: string;
}

export class AcceptInvitationDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @FitsBcrypt()
  password!: string;
}
