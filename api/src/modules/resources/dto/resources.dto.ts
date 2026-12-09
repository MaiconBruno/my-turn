import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../../common/errors/request-input';

export class ResourceFieldsDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(80)
  location?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10000)
  capacity?: number;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(10)
  plate?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(80)
  model?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10000)
  quantity?: number;

  @IsOptional()
  @IsIn(['hourly', 'daily'])
  bookingMode?: 'hourly' | 'daily';
}

export class CreateResourceDto extends ResourceFieldsDto {
  @IsIn(['room', 'workstation', 'vehicle', 'equipment'])
  category!: 'room' | 'workstation' | 'vehicle' | 'equipment';
}

export class UpdateResourceDto extends ResourceFieldsDto {
  /** RF69: sem isso, a edição que cancelaria reservas é recusada. */
  @IsOptional()
  @IsBoolean()
  confirmImpact?: boolean;
}

export class ListResourcesDto {
  @IsOptional()
  @IsIn(['room', 'workstation', 'vehicle', 'equipment'])
  category?: 'room' | 'workstation' | 'vehicle' | 'equipment';
}
