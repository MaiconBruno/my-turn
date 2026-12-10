import { Transform } from 'class-transformer';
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
import { PageQueryDto } from '../../../common/pagination/page-query.dto';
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

/** RF90: filtros comuns às listas de reservas e à fila de aprovação. */
export class ReservationFiltersDto extends PageQueryDto {
  @IsOptional()
  @IsUUID()
  teamId?: string;

  @IsOptional()
  @IsIn(['room', 'workstation', 'vehicle', 'equipment'])
  category?: 'room' | 'workstation' | 'vehicle' | 'equipment';

  @IsOptional()
  @IsUUID()
  resourceId?: string;

  @IsOptional()
  @Matches(DATE)
  @IsISO8601({ strict: true })
  from?: string;

  @IsOptional()
  @Matches(DATE)
  @IsISO8601({ strict: true })
  to?: string;
}

export class ListReservationsDto extends ReservationFiltersDto {
  @IsOptional()
  @IsIn(['upcoming', 'past'])
  scope?: 'upcoming' | 'past';

  /** Uma ou várias situações, separadas por vírgula. */
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  @IsIn(['pending', 'confirmed', 'refused', 'canceled'], { each: true })
  status?: ('pending' | 'confirmed' | 'refused' | 'canceled')[];
}

export class PeopleQueryDto {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  q?: string;
}
