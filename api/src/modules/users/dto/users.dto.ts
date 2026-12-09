import { IsIn, IsOptional, IsUUID, ValidateIf } from 'class-validator';

export class ListUsersDto {
  /** Id da equipe, ou `none` para colaboradores sem equipe. */
  @IsOptional()
  @ValidateIf((dto: ListUsersDto) => dto.teamId !== 'none')
  @IsUUID()
  teamId?: string;
}

export class ChangeRoleDto {
  @IsIn(['admin', 'manager', 'collaborator'])
  role!: 'admin' | 'manager' | 'collaborator';
}
