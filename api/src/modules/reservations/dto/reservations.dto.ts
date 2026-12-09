import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../../common/errors/request-input';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

class PeriodDto {
  @IsOptional()
  @IsISO8601({ strict: true })
  startAt?: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  endAt?: string;

  @IsOptional()
  @Matches(DATE)
  @IsISO8601({ strict: true })
  startDate?: string;

  @IsOptional()
  @Matches(DATE)
  @IsISO8601({ strict: true })
  endDate?: string;
}

export class CreateReservationDto extends PeriodDto {
  /** Chave de idempotência gerada pela tela (RNF07). */
  @IsUUID()
  commandId!: string;

  @IsUUID()
  resourceId!: string;

  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsUUID(undefined, { each: true })
  participantIds?: string[];
}

export class UpdateReservationDto extends PeriodDto {
  /** Versão que a tela leu; se mudou, a alteração é recusada (RNF08). */
  @IsInt()
  version!: number;

  @IsOptional()
  @IsUUID()
  resourceId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsUUID(undefined, { each: true })
  participantIds?: string[];
}

export class CancelReservationDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class SetParticipantsDto {
  /** Versão que a tela leu; se mudou, a lista não é trocada (RNF08). */
  @IsInt()
  version!: number;

  @IsArray()
  @ArrayMaxSize(100)
  @IsUUID(undefined, { each: true })
  participantIds!: string[];
}

export class AgendaQueryDto {
  @Matches(DATE)
  @IsISO8601({ strict: true })
  from!: string;

  @Matches(DATE)
  @IsISO8601({ strict: true })
  to!: string;
}

export class OccupancyQueryDto {
  @Matches(DATE)
  @IsISO8601({ strict: true })
  date!: string;
}

export class ListReservationsDto {
  @IsOptional()
  @IsIn(['upcoming', 'past'])
  scope?: 'upcoming' | 'past';

  @IsOptional()
  @IsUUID()
  teamId?: string;
}

export class PeopleQueryDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  q?: string;
}
