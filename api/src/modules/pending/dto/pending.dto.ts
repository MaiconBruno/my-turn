import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { PageQueryDto } from '../../../common/pagination/page-query.dto';
import { Trim } from '../../../common/errors/request-input';

/** RF58: filtro por equipe do gerente com mais de uma. */
export class ListPendingDto extends PageQueryDto {
  @IsOptional()
  @IsUUID()
  teamId?: string;
}

export class RefuseDto {
  /** RF62: motivo opcional, enviado a quem pediu. */
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(300)
  reason?: string;
}
