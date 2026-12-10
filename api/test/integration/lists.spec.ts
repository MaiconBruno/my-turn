// RNF35 (paginação no backend), RF90 (filtros de reservas) e o escopo das rotas de lista.
import '../helpers/env-limits';
import { itemsOf, reserve, startApp, workday, type TestApp } from '../helpers/app';

type Client = Awaited<ReturnType<TestApp['signIn']>>;
type Body = Record<string, unknown>;

const code = (response: { body: unknown }) => (response.body as Body).code;
const idsOf = (response: { body: unknown }) => itemsOf<{ id: string }>(response).map((i) => i.id);
const dayOf = (day: number) => workday(day, '12:00').toISOString().slice(0, 10);

describe('listas: paginação, filtros e escopo', () => {
  let app: TestApp;
  let admin: Client;
  let marina: Client;
  let caio: Client;
  let produto: string;
  let alheia: string;
  let roomId: string;
  let carId: string;
  const bookings: Record<'pending' | 'confirmed' | 'car', string> = {
    pending: '',
    confirmed: '',
    car: '',
  };

  beforeAll(async () => {
    app = await startApp();
    await app.user('Ada Admin', 'admin');
    await app.user('Marina', 'manager');
    admin = await app.signIn('ada.admin@falqon.test');
    marina = await app.signIn('marina@falqon.test');
    produto = ((await marina.post('/teams', { name: 'Produto' }).expect(201)).body as Body)
      .id as string;
    const other = await app.user('Otavio', 'manager');
    alheia = (
      (await admin.post('/teams', { name: 'Alheia', managerIds: [other.id] }).expect(201))
        .body as Body
    ).id as string;
    const owner = await app.user('Caio', 'collaborator', produto);
    caio = await app.signIn('caio@falqon.test');
    for (let index = 0; index < 11; index += 1) {
      await app.user(`Membro ${String(index).padStart(2, '0')}`, 'collaborator', produto);
    }
    const resource = async (data: object) =>
      (await app.db.prisma.resource.create({ data: data as never })).id;
    roomId = await resource({
      category: 'room',
      name: 'Sala',
      location: '1',
      capacity: 4,
      bookingMode: 'hourly',
    });
    carId = await resource({
      category: 'vehicle',
      name: 'Carro',
      plate: 'ABC1D23',
      model: 'Hatch',
      capacity: 5,
      bookingMode: 'daily',
    });
    const book = async (resourceId: string, day: number, status: 'pending' | 'confirmed') =>
      (
        await reserve(app, {
          resourceId,
          ownerId: owner.id,
          status,
          startAt: workday(day, '09:00'),
          endAt: workday(day, '10:00'),
        })
      ).id;
    bookings.pending = await book(roomId, 3, 'pending');
    bookings.confirmed = await book(roomId, 5, 'confirmed');
    bookings.car = await book(carId, 7, 'confirmed');
  });

  afterAll(async () => {
    await app.close();
  });

  it('RNF35: 10 por página, com o total, sem aceitar outro tamanho', async () => {
    const first = await marina.get(`/teams/${produto}/members`).expect(200);
    expect(first.body).toMatchObject({ total: 12, page: 1, pageSize: 10 });
    expect(itemsOf(first)).toHaveLength(10);
    const second = await marina.get(`/teams/${produto}/members?page=2`).expect(200);
    expect(second.body).toMatchObject({ total: 12, page: 2 });
    expect(itemsOf(second)).toHaveLength(2);
    expect(idsOf(first)).not.toEqual(expect.arrayContaining(idsOf(second)));
    expect((await admin.get('/users?page=2').expect(200)).body).toMatchObject({ page: 2 });
    for (const query of ['page=0', 'page=abc']) {
      expect(code(await admin.get(`/users?${query}`).expect(422))).toBe('VALIDATION_ERROR');
    }
    // O tamanho pedido pelo cliente é ignorado.
    for (const query of ['pageSize=100', 'limit=100']) {
      const forced = await admin.get(`/users?${query}`).expect(200);
      expect(forced.body).toMatchObject({ pageSize: 10 });
      expect(itemsOf(forced)).toHaveLength(10);
    }
  });

  it('RF90: cada filtro restringe as reservas, e juntos se somam', async () => {
    const mine = async (query: string) =>
      idsOf(await caio.get(`/reservations/mine?${query}`).expect(200)).sort();
    const all = [bookings.pending, bookings.confirmed, bookings.car].sort();

    expect(await mine('')).toEqual(all);
    expect(await mine('status=pending')).toEqual([bookings.pending]);
    expect(await mine('status=pending,confirmed')).toEqual(all);
    expect(await mine('category=vehicle')).toEqual([bookings.car]);
    expect(await mine(`resourceId=${roomId}`)).toEqual(
      [bookings.pending, bookings.confirmed].sort(),
    );
    expect(await mine(`from=${dayOf(5)}&to=${dayOf(5)}`)).toEqual([bookings.confirmed]);
    expect(await mine(`resourceId=${carId}&status=pending`)).toEqual([]);
    expect(code(await caio.get('/reservations/mine?status=outra').expect(422))).toBe(
      'VALIDATION_ERROR',
    );
    expect(code(await caio.get('/reservations/mine?from=ontem').expect(422))).toBe(
      'VALIDATION_ERROR',
    );
  });

  it('RF90: nas pendências os filtros valem só para quem está no escopo', async () => {
    const pending = async (query: string) =>
      idsOf(await marina.get(`/pending/reservations?${query}`).expect(200));

    expect(await pending(`category=room&from=${dayOf(3)}`)).toEqual([bookings.pending]);
    expect(await pending('category=vehicle')).toEqual([]);
    expect(await pending(`resourceId=${carId}`)).toEqual([]);
    expect(await pending(`to=${dayOf(2)}`)).toEqual([]);
  });

  it('RNF02, RF82: as rotas novas de equipe recusam quem está fora do escopo', async () => {
    for (const path of [
      `/teams/${alheia}`,
      `/teams/${alheia}/members`,
      `/teams/${alheia}/managers`,
    ]) {
      expect(code(await marina.get(path).expect(403))).toBe('FORBIDDEN_SCOPE');
      expect(code(await caio.get(path).expect(403))).toBe('FORBIDDEN_ROLE');
    }
    expect((await marina.get('/teams/options').expect(200)).body).toEqual([
      { id: produto, name: 'Produto' },
    ]);
    const members = itemsOf<{ email: string }>(await marina.get(`/teams/${produto}/members`));
    expect(members.every((one) => one.email.includes('***'))).toBe(true);
    expect(JSON.stringify((await marina.get('/users/options').expect(200)).body)).not.toContain(
      '@',
    );
  });
});
