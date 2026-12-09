import type { Actor } from '../../../common/access/access';
import type { PrismaService } from '../../../common/prisma/prisma.service';
import { resourceOccupancy } from './occupancy';

const row = (id: string, ownerId: string, participantIds: string[] = []) => ({
  reservationId: id,
  ownerId,
  ownerName: `Nome ${ownerId}`,
  teamId: 'ti',
  participantIds,
  status: 'confirmed',
  startAt: new Date('2026-12-14T12:00:00Z'),
  endAt: new Date('2026-12-14T13:00:00Z'),
});

function prismaWith(
  resource: object,
  rows: object[],
  quantity: number | null = null,
  managed: string[] = [],
) {
  const list = (items: object[]) => ({ findMany: jest.fn(() => Promise.resolve(items)) });
  return {
    resource: {
      findUnique: () =>
        Promise.resolve({
          isActive: true,
          category: 'room',
          layout: 'single',
          occupancyMode: 'exclusive',
          capacity: null,
          quantity: null,
          ...resource,
        }),
    },
    reservationAgendaView: list(rows),
    reservation: list(
      (rows as { reservationId: string }[]).map((item) => ({ id: item.reservationId, quantity })),
    ),
    teamManager: { findMany: () => Promise.resolve(managed.map((teamId) => ({ teamId }))) },
  } as unknown as PrismaService;
}

const actor = (id: string, role: Actor['role'] = 'collaborator'): Actor => ({ id, role });
const read = (prisma: PrismaService, who: Actor) =>
  resourceOccupancy(prisma, who, 'r', '2026-12-14');

describe('resourceOccupancy', () => {
  it('RF86: individual tem um lugar, mesmo com capacidade informativa', async () => {
    const car = prismaWith({ category: 'vehicle', capacity: 5 }, [row('a', 'dono')]);

    await expect(read(car, actor('x'))).resolves.toMatchObject({
      total: 1,
      entries: [{ seats: 1 }],
    });
  });

  it('RF87: a mesa tem o total de lugares e um por reserva', async () => {
    const table = prismaWith({ category: 'workstation', layout: 'shared_table', capacity: 4 }, [
      row('a', 'dono'),
      row('b', 'outro'),
    ]);

    await expect(read(table, actor('x'))).resolves.toMatchObject({
      total: 4,
      entries: [{ seats: 1 }, { seats: 1 }],
    });
  });

  it('RF32: na sala de reunião os lugares são o dono mais os participantes', async () => {
    const room = prismaWith({ layout: 'meeting', capacity: 6 }, [
      row('a', 'dono', ['p1', 'p2', 'dono']),
    ]);

    await expect(read(room, actor('x'))).resolves.toMatchObject({
      total: 6,
      entries: [{ seats: 3 }],
    });
  });

  it('RF27: no equipamento os lugares são as unidades reservadas', async () => {
    const kit = prismaWith({ category: 'equipment', quantity: 3 }, [row('a', 'dono')], 2);

    await expect(read(kit, actor('x'))).resolves.toMatchObject({
      total: 3,
      entries: [{ seats: 2 }],
    });
  });

  it('RF40: o nome só vai para quem pode ver; "meu" vale para dono e participante', async () => {
    const prisma = prismaWith({ layout: 'meeting', capacity: 6 }, [row('a', 'dono', ['p1'])]);
    const entry = async (who: Actor) => (await read(prisma, who)).entries[0];

    await expect(entry(actor('x'))).resolves.toMatchObject({ ownerName: null, mine: false });
    await expect(entry(actor('dono'))).resolves.toMatchObject({
      ownerName: 'Nome dono',
      mine: true,
    });
    await expect(entry(actor('p1'))).resolves.toMatchObject({ ownerName: 'Nome dono', mine: true });
    await expect(entry(actor('a', 'admin'))).resolves.toMatchObject({
      ownerName: 'Nome dono',
      mine: false,
    });
  });

  it('RF39: o gerente vê o nome só nas equipes dele', async () => {
    const nameFor = async (managed: string[]) => {
      const desk = prismaWith({}, [row('a', 'dono')], null, managed);
      return (await read(desk, actor('g', 'manager'))).entries[0]?.ownerName;
    };

    await expect(nameFor(['ti'])).resolves.toBe('Nome dono');
    await expect(nameFor(['rh'])).resolves.toBeNull();
  });

  it('RF19: recurso inativo não existe para quem não é admin', async () => {
    const off = prismaWith({ isActive: false }, []);

    await expect(read(off, actor('x'))).rejects.toMatchObject({ code: 'RESOURCE_NOT_FOUND' });
    await expect(read(off, actor('a', 'admin'))).resolves.toMatchObject({ entries: [] });
  });
});
