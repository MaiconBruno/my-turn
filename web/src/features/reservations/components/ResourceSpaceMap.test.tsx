import { screen, within } from '@testing-library/react';
import { delay, http } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeApi, refuse } from '@/test/admin';
import { server } from '@/test/msw/server';
import { renderRoute } from '@/test/render';
import { me, resource } from '@/test/reservations';

// 2030-01-07 é segunda-feira; o funcionamento do exemplo é das 08:00 às 18:00.
const DAY = '2030-01-07';
const cabin = resource('c1', 'Cabine', { capacity: 1, layout: 'single' });
const TABLE = { category: 'workstation', layout: 'shared_table', capacity: 3 };
const MEETING = { layout: 'meeting', capacity: 4 };
const agenda = (extra: object = {}) => ({
  resource: { ...cabin, ...extra },
  businessHours: [{ weekday: 1, opensAt: '08:00', closesAt: '18:00' }],
  entries: [],
});
const entry = (from: string, to: string, extra: object = {}) => ({
  startAt: `${DAY}T${from}:00-03:00`,
  endAt: `${DAY}T${to}:00-03:00`,
  seats: 1,
  mine: false,
  ownerName: null,
  ...extra,
});

function open(entries: object[], extra: object = {}, date = DAY, total = 1) {
  fakeApi(
    {
      '/resources/c1/agenda': agenda(extra),
      '/resources/c1/occupancy': { total, entries },
    },
    {},
    me,
  );
  return renderRoute(`/recursos/c1?data=${date}`);
}
const map = async () => within(await screen.findByRole('list', { name: 'Mapa do espaço' }));
const drawing = () => screen.getByRole('img', { name: 'Desenho: Mapa do espaço' });
const link = { name: 'Abrir reserva' };

describe('mapa do espaço', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('RF86: lugar vazio aparece livre e abre a reserva do recurso no dia', async () => {
    const { user, router } = await open([]);
    const seat = await map();

    expect(seat.getByText('Livre')).toBeInTheDocument();
    expect(seat.getByText('Livre o dia todo')).toBeInTheDocument();
    await user.click(seat.getByRole('link', link));

    expect(router.state.location.pathname).toBe('/reservas/nova');
    expect(router.state.location.search).toEqual({ recurso: 'c1', data: DAY });
  });

  it('RF22, RF40: ocupado em parte do dia segue livre e não mostra nome escondido', async () => {
    await open([entry('09:00', '10:00')]);
    const seat = await map();

    expect(seat.getByText('Livre')).toBeInTheDocument();
    expect(seat.getByText('09:00–10:00')).toBeInTheDocument();
    expect(seat.getByRole('link', link)).toBeInTheDocument();
  });

  it('RF86: tomado o dia inteiro, fica ocupado, com quem reservou e sem link', async () => {
    await open([
      entry('08:00', '12:00', { ownerName: 'Lia Souza' }),
      entry('12:00', '18:00', { ownerName: 'Bia' }),
    ]);
    const seat = await map();

    expect(seat.getByText('Ocupado')).toBeInTheDocument();
    expect(seat.getByText('12:00–18:00 · Bia')).toBeInTheDocument();
    expect(seat.queryByRole('link')).not.toBeInTheDocument();
    // O desenho mostra as iniciais de quem reservou, num círculo.
    expect(within(drawing()).getByText('LS')).toHaveAttribute('data-slot', 'seat-person');
  });

  it('RF40: sem permissão para o nome, o círculo do desenho é genérico', async () => {
    await open([entry('08:00', '18:00')]);
    await map();

    expect(drawing().querySelector('[data-slot="seat-person"]')?.tagName).toBe('svg');
  });

  it('RNF14: a própria reserva é identificada por texto', async () => {
    await open([entry('09:00', '10:00', { mine: true, ownerName: 'Caio' })]);
    const seat = await map();

    expect(seat.getByText('Sua reserva')).toBeInTheDocument();
    expect(seat.getByText('Ainda há horário livre')).toBeInTheDocument();
    expect(seat.getByRole('link', link)).toBeInTheDocument();
  });

  it('RNF14: com o dia tomado, a própria reserva diz que não há horário', async () => {
    await open([entry('08:00', '18:00', { mine: true, ownerName: 'Caio' })]);
    const seat = await map();

    expect(seat.getByText('Sem horário livre')).toBeInTheDocument();
    expect(seat.queryByRole('link')).not.toBeInTheDocument();
  });

  it('RF87: a mesa distribui as reservas pelos lugares, e clicar num livre abre a reserva', async () => {
    const { user, router } = await open(
      [
        entry('14:00', '15:00', { ownerName: 'Bia' }),
        entry('09:00', '10:00', { ownerName: 'Lia Souza' }),
        entry('09:00', '12:00', { ownerName: 'Caio Henrique' }),
      ],
      TABLE,
      DAY,
      3,
    );
    const seats = await map();
    const item = (name: string) => within(seats.getByText(name).closest('li') as HTMLElement);

    // Quem começa depois de outra terminar reaproveita o lugar.
    expect(item('Lugar A1').getByText('14:00–15:00 · Bia')).toBeInTheDocument();
    expect(item('Lugar A2').getByText('09:00–12:00 · Caio Henrique')).toBeInTheDocument();
    expect(item('Lugar A3').getByText('Livre o dia todo')).toBeInTheDocument();
    expect(seats.getAllByRole('link', link)).toHaveLength(3);
    expect(within(drawing()).getByText('A3')).toBeInTheDocument();
    expect(within(drawing()).getByText('CH')).toBeInTheDocument();

    await user.click(drawing().querySelector('[data-seat="A3"]') as Element);
    expect(router.state.location.pathname).toBe('/reservas/nova');
  });

  it('RF32: na sala de reunião os lugares são o dono e os participantes, e a reserva é da sala', async () => {
    await open([entry('09:00', '10:00', { seats: 3, ownerName: 'Lia Souza' })], MEETING, DAY, 4);
    const seats = await map();
    const item = (name: string) => within(seats.getByText(name).closest('li') as HTMLElement);

    expect(item('Lugar 1').getByText('09:00–10:00 · Lia Souza')).toBeInTheDocument();
    expect(item('Lugar 3').getByText('09:00–10:00')).toBeInTheDocument();
    expect(item('Lugar 4').getByText('Livre o dia todo')).toBeInTheDocument();
    expect(within(drawing()).getByText('LS')).toBeInTheDocument();
    // Uma ação só, para a sala inteira.
    expect(seats.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', link)).toHaveLength(1);
  });

  it('RF25: dia que já passou não aparece como livre', async () => {
    await open([], {}, '2020-01-06');
    const seat = await map();

    expect(seat.getByText('Encerrado')).toBeInTheDocument();
    expect(seat.queryByRole('link')).not.toBeInTheDocument();
  });

  it('RF25: no próprio dia, o horário que passou não conta como vago', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(`${DAY}T15:00:00-03:00`));
    await open([entry('15:00', '18:00')]);

    expect((await map()).getByText('Ocupado')).toBeInTheDocument();
  });

  it('RNF16: mostra carregando enquanto a ocupação não chega', async () => {
    fakeApi({ '/resources/c1/agenda': agenda() }, {}, me);
    server.use(
      http.get('/api/resources/c1/occupancy', async () => {
        await delay('infinite');
      }),
    );
    await renderRoute(`/recursos/c1?data=${DAY}`);
    const card = await screen.findByRole('region', { name: /Mapa do espaço em/ });

    expect(within(card).getByText('Carregando…')).toBeInTheDocument();
  });

  it('RF19: recurso inativo não oferece reserva e diz por quê', async () => {
    await open([], { ...MEETING, isActive: false }, DAY, 4);

    expect((await map()).queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Recurso inativo: não aceita reserva.')).toBeInTheDocument();
  });

  it('RF25: dia sem funcionamento aparece como fechado', async () => {
    await open([], {}, '2030-01-06');

    expect(await screen.findByText('Fechado neste dia.')).toBeInTheDocument();
  });

  it('RNF16: mostra o erro da leitura de ocupação', async () => {
    fakeApi(
      {
        '/resources/c1/agenda': agenda(),
        '/resources/c1/occupancy': refuse('RESOURCE_NOT_FOUND', 404),
      },
      {},
      me,
    );
    await renderRoute(`/recursos/c1?data=${DAY}`);

    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('ADR 0016: veículo não tem mapa do espaço', async () => {
    await open([], { category: 'vehicle', capacity: 5 });

    expect(await screen.findByRole('heading', { name: 'Cabine' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /Mapa do espaço em/ })).not.toBeInTheDocument();
  });
});
