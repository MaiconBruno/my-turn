import { IsIn, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { Trim } from '../../../common/errors/request-input';

export class ListPendingDto {
  @IsOptional()
  @IsIn(['reservations', 'transfers', 'managerRequests'])
  type?: 'reservations' | 'transfers' | 'managerRequests';

  /** RF58: filtro por equipe do gerente com mais de uma. */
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
