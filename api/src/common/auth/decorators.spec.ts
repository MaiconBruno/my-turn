import type { ExecutionContext } from '@nestjs/common';
import { currentUserFrom, Roles, ROLES } from './decorators';

describe('decorators de acesso', () => {
  it('RNF02: @CurrentUser devolve o usuário da requisição', () => {
    const user = { id: 'u1' };
    const context = {
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as unknown as ExecutionContext;

    expect(currentUserFrom(undefined, context)).toBe(user);
  });

  it('RNF02: @Roles guarda os níveis da rota', () => {
    class Alvo {}
    Roles('admin', 'manager')(Alvo);

    expect(Reflect.getMetadata(ROLES, Alvo)).toEqual(['admin', 'manager']);
  });
});
