import { IsIn, IsOptional } from 'class-validator';
import { PageQueryDto } from '../../../common/pagination/page-query.dto';

export class ListAuditDto extends PageQueryDto {
  @IsOptional()
  @IsIn(['action', 'refusal', 'automatic', 'error'])
  type?: 'action' | 'refusal' | 'automatic' | 'error';

  @IsOptional()
  @IsIn(['users', 'teams', 'resources', 'reservations', 'settings'])
  area?: 'users' | 'teams' | 'resources' | 'reservations' | 'settings';
}
