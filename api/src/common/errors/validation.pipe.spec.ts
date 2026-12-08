import { IsString } from 'class-validator';
import { createValidationPipe, toValidationError } from './validation.pipe';

class Dto {
  @IsString()
  email!: string;
}

const run = (body: object) =>
  createValidationPipe().transform(body, { type: 'body', metatype: Dto });

describe('validação dos DTOs', () => {
  it('RNF16: devolve VALIDATION_ERROR com os campos', () => {
    expect(toValidationError([{ property: 'email' }])).toMatchObject({
      code: 'VALIDATION_ERROR',
      status: 422,
      details: { fields: ['email'] },
    });
  });

  it('RNF16: o pipe recusa campo inválido com o erro do catálogo', async () => {
    await expect(run({ email: 1 })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      details: { fields: ['email'] },
    });
  });

  it('RNF02: o pipe descarta o que o DTO não declara', async () => {
    await expect(run({ email: 'a', role: 'admin' })).resolves.toEqual({ email: 'a' });
  });
});
