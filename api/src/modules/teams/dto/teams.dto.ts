import { ArrayUnique, IsArray, IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';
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
  @IsArray()
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  managerIds!: string[];
}

export class AddMemberDto {
  @IsUUID()
  userId!: string;
}
