import type { TransactionClient } from '../../common/prisma/prisma.service';
import { notify } from './notify';

describe('notify', () => {
  const createMany = jest.fn();
  const tx = { notification: { createMany } } as unknown as TransactionClient;

  it('RF44: uma cópia por destinatário, sem repetir', async () => {
    await notify(tx, ['a', 'a', 'b'], 'team_changed', 'Mudou');

    expect(createMany).toHaveBeenCalledWith({
      data: [
        { userId: 'a', type: 'team_changed', message: 'Mudou', payload: {} },
        { userId: 'b', type: 'team_changed', message: 'Mudou', payload: {} },
      ],
    });
  });

  it('RF44: sem destinatário, não grava nada', async () => {
    createMany.mockClear();

    await notify(tx, [], 'team_changed', 'Mudou');

    expect(createMany).not.toHaveBeenCalled();
  });
});
