import { ValidationPipe, type ValidationError } from '@nestjs/common';
import { BusinessRuleError } from './business-rule.error';

export function toValidationError(errors: ValidationError[]): BusinessRuleError {
  return new BusinessRuleError('VALIDATION_ERROR', {
    fields: errors.map((error) => error.property),
  });
}

/** Valida os DTOs e descarta o que não foi declarado. */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: toValidationError,
  });
}
