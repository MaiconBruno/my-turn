import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../../common/errors/request-input';

export class TeamNameDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;
}

export class ManagersDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  managerIds!: string[];
}

export class CreateTeamDto extends TeamNameDto {
  /** Só o administrador envia: o gerente vira o gerente da equipe que cria (RF54). */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  managerIds?: string[];
}

export class TransferRequestDto {
  @IsUUID()
  userId!: string;

  @IsUUID()
  toTeamId!: string;
}

export class ManagerRequestDto {
  @IsUUID()
  teamId!: string;

  @IsUUID()
  toManagerId!: string;

  @IsIn(['handover', 'join'])
  type!: 'handover' | 'join';
}

export class AddMemberDto {
  @IsUUID()
  userId!: string;
}
