import { Param, ParseUUIDPipe } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { BusinessRuleError } from './business-rule.error';

export const uuidPipe = new ParseUUIDPipe({
  exceptionFactory: () => new BusinessRuleError('VALIDATION_ERROR'),
});

/** Parâmetro de rota que precisa ser um id: texto solto vira `VALIDATION_ERROR`, não erro 500. */
export const IdParam = (name = 'id') => Param(name, uuidPipe);

/** Apara as pontas antes de validar: só espaços não é um nome. */
export const Trim = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value));
