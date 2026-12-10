import type { TransactionClient } from '../../common/prisma/prisma.service';
import { forgetInReasons, redactor } from './forget-reasons';

const person = { name: 'Eva Souza', email: 'eva@falqon.test' };
const GONE = 'Usuário removido';

const table = (rows: object[]) => ({
  findMany: jest.fn(() => Promise.resolve(rows)),
  update: jest.fn(() => Promise.resolve()),
});

describe('forgetInReasons', () => {
  it('RF81: troca nome e e-mail sem diferenciar maiúsculas e sem cortar outra palavra', () => {
    const redact = redactor(person, GONE);

    expect(redact('Pedido de eva souza (EVA@falqon.test).')).toBe(`Pedido de ${GONE} (${GONE}).`);
    expect(redact('Eva Souzaneto não é a mesma pessoa')).toBe('Eva Souzaneto não é a mesma pessoa');
  });

  it('RF81: limpa os motivos de reserva, pedidos, avisos e auditoria', async () => {
    const tx = {
      reservationStatusControl: table([{ reservationId: 'r', statusReason: 'Eva Souza faltou' }]),
      teamTransfer: table([{ id: 't', reason: 'Combinado com Eva Souza' }]),
      teamManagerRequest: table([{ id: 'm', reason: 'Eva Souza assume' }]),
      notification: table([
        { id: 'n', message: 'Eva Souza: reserva recusada. Motivo: Eva Souza faltou' },
        { id: 'x', message: 'motivo: Eva Souza' },
      ]),
      auditLog: table([{ id: 'a', details: { ownerId: 'o', reason: 'Eva Souza faltou' } }]),
    };

    await forgetInReasons(tx as unknown as TransactionClient, person, GONE);

    expect(tx.reservationStatusControl.update).toHaveBeenCalledWith({
      where: { reservationId: 'r' },
      data: { statusReason: `${GONE} faltou` },
    });
    expect(tx.teamTransfer.update).toHaveBeenCalledWith({
      where: { id: 't' },
      data: { reason: `Combinado com ${GONE}` },
    });
    expect(tx.teamManagerRequest.update).toHaveBeenCalledWith({
      where: { id: 'm' },
      data: { reason: `${GONE} assume` },
    });
    expect(tx.notification.update).toHaveBeenCalledTimes(1);
    expect(tx.notification.update).toHaveBeenCalledWith({
      where: { id: 'n' },
      data: { message: `Eva Souza: reserva recusada. Motivo: ${GONE} faltou` },
    });
    expect(tx.auditLog.update).toHaveBeenCalledWith({
      where: { id: 'a' },
      data: { details: { ownerId: 'o', reason: `${GONE} faltou` } },
    });
  });

  it('RF81: motivo nulo não quebra a anonimização', async () => {
    const tx = {
      reservationStatusControl: table([{ reservationId: 'r', statusReason: null }]),
      teamTransfer: table([{ id: 't', reason: null }]),
      teamManagerRequest: table([{ id: 'm', reason: null }]),
      notification: table([]),
      auditLog: table([]),
    };

    await forgetInReasons(tx as unknown as TransactionClient, person, GONE);

    expect(tx.teamTransfer.update).toHaveBeenCalledWith({
      where: { id: 't' },
      data: { reason: '' },
    });
  });
});
