import { IsIn, IsOptional, IsString, IsUUID, MaxLength, ValidateIf } from 'class-validator';
import { PageQueryDto } from '../../../common/pagination/page-query.dto';

export class ListUsersDto extends PageQueryDto {
  /** Id da equipe, ou `none` para colaboradores sem equipe. */
  @IsOptional()
  @ValidateIf((dto: ListUsersDto) => dto.teamId !== 'none')
  @IsUUID()
  teamId?: string;

  /** Trecho do nome, sem diferenciar maiúsculas. Só a lista paginada usa. */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
}

export class ChangeRoleDto {
  /** O administrador é um só, criado pelo seed: ninguém é promovido a ele (RF07). */
  @IsIn(['manager', 'collaborator'])
  role!: 'manager' | 'collaborator';
}
