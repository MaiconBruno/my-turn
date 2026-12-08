import { createValidationPipe, toValidationError } from './validation.pipe';

describe('validação dos DTOs', () => {
  it('RNF16: devolve VALIDATION_ERROR com os campos', () => {
    expect(toValidationError([{ property: 'email' }])).toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 422,
      details: { fields: ['email'] },
    });
    expect(createValidationPipe()).toBeDefined();
  });
});
