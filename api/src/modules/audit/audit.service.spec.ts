import type { PrismaService } from '../../common/prisma/prisma.service';
import { requestContext } from '../../common/logging/request-context';
import { AuditService } from './audit.service';

describe('AuditService', () => {
  const create = jest.fn();
  const service = new AuditService({ auditLog: { create } } as unknown as PrismaService);
  const entry = { type: 'action', area: 'users', action: 'x', entity: 'user' } as const;

  beforeEach(() => create.mockReset());

  it('RNF30, RNF29: grava com o e-mail mascarado e o request_id', async () => {
    await requestContext.run({ requestId: 'req-12345678' }, () =>
      service.record({ ...entry, details: { email: 'joana@empresa.com' } }),
    );

    expect(create).toHaveBeenCalledWith({
      data: { ...entry, details: { email: 'jo***@empresa.com' }, requestId: 'req-12345678' },
    });
  });

  it('RF77: usa a transação da ação quando ela é passada', async () => {
    const tx = { auditLog: { create: jest.fn() } };

    await service.record(entry, tx as never);

    expect(tx.auditLog.create).toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });
});
