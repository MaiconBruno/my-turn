import { IsIn, IsOptional, IsUUID, ValidateIf } from 'class-validator';

export class ListUsersDto {
  /** Id da equipe, ou `none` para colaboradores sem equipe. */
  @IsOptional()
  @ValidateIf((dto: ListUsersDto) => dto.teamId !== 'none')
  @IsUUID()
  teamId?: string;
}

export class ChangeRoleDto {
  /** O administrador é um só, criado pelo seed: ninguém é promovido a ele (RF07). */
  @IsIn(['manager', 'collaborator'])
  role!: 'manager' | 'collaborator';
}
