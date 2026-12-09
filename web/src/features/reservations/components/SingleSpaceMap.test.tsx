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

function open(entries: object[], extra: object = {}, date = DAY) {
  fakeApi(
    {
      '/resources/c1/agenda': agenda(extra),
      '/resources/c1/occupancy': { total: 1, entries },
    },
    {},
    me,
  );
  return renderRoute(`/recursos/c1?data=${date}`);
}
const map = async () => within(await screen.findByRole('list', { name: 'Mapa do espaço' }));
const link = { name: 'Abrir reserva' };

describe('mapa da sala individual', () => {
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
      entry('08:00', '12:00', { ownerName: 'Lia' }),
      entry('12:00', '18:00', { ownerName: 'Bia' }),
    ]);
    const seat = await map();

    expect(seat.getByText('Ocupado')).toBeInTheDocument();
    expect(seat.getByText('08:00–12:00 · Lia')).toBeInTheDocument();
    expect(seat.queryByRole('link')).not.toBeInTheDocument();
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

  it('RF86: o lugar reservado mostra as iniciais de quem reservou, num círculo', async () => {
    await open([
      entry('09:00', '10:00', { ownerName: 'Lia Souza' }),
      entry('10:00', '11:00', { ownerName: 'Lia Souza' }),
      entry('11:00', '12:00', { ownerName: 'Bia' }),
    ]);
    const seat = await map();

    expect(seat.getByText('LS')).toHaveAttribute('data-slot', 'seat-person');
    expect(seat.getByText('B')).toBeInTheDocument();
  });

  it('RF40: sem permissão para o nome, o círculo é genérico', async () => {
    await open([entry('09:00', '10:00')]);
    const card = (await screen.findByRole('list', { name: 'Mapa do espaço' })).querySelector(
      '[data-slot="seat-person"]',
    );

    expect(card).toHaveTextContent('');
    expect(card?.querySelector('svg')).toBeInTheDocument();
  });

  it('RF19: recurso inativo não oferece reserva', async () => {
    await open([], { isActive: false });

    expect((await map()).queryByRole('link')).not.toBeInTheDocument();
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

  it('ADR 0016: sala de reunião não usa o mapa individual', async () => {
    await open([], { layout: 'meeting' });

    expect(await screen.findByRole('heading', { name: 'Cabine' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /Mapa do espaço em/ })).not.toBeInTheDocument();
  });
});
