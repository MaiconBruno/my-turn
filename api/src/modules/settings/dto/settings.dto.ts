import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class OpeningDto {
  @IsInt()
  @Min(0)
  @Max(6)
  weekday!: number;

  @Matches(TIME)
  opensAt!: string;

  @Matches(TIME)
  closesAt!: string;
}

export class BusinessHoursDto {
  @IsArray()
  @ArrayUnique((day: OpeningDto) => day.weekday)
  @ValidateNested({ each: true })
  @Type(() => OpeningDto)
  days!: OpeningDto[];

  @IsOptional()
  @IsBoolean()
  confirmImpact?: boolean;
}

export class CategoryRuleDto {
  @IsIn(['room', 'workstation', 'vehicle', 'equipment'])
  category!: 'room' | 'workstation' | 'vehicle' | 'equipment';

  @IsInt()
  @Min(1)
  @Max(3650)
  maxAdvanceDays!: number;

  @IsInt()
  @Min(1)
  @Max(1000)
  maxActiveReservations!: number;
}

export class CategoryRulesDto {
  @IsArray()
  @ArrayUnique((rule: CategoryRuleDto) => rule.category)
  @ValidateNested({ each: true })
  @Type(() => CategoryRuleDto)
  rules!: CategoryRuleDto[];
}
