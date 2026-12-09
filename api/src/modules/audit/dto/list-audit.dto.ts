import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class ListAuditDto {
  @IsOptional()
  @IsIn(['action', 'refusal', 'automatic', 'error'])
  type?: 'action' | 'refusal' | 'automatic' | 'error';

  @IsOptional()
  @IsIn(['users', 'teams', 'resources', 'reservations', 'settings'])
  area?: 'users' | 'teams' | 'resources' | 'reservations' | 'settings';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  page?: number;
}
