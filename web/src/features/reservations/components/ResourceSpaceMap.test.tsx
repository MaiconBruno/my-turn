import { act, screen, within } from '@testing-library/react';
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
const drawing = () => screen.findByRole('group', { name: 'Mapa do espaço' });
/** A cadeira do desenho: botão quando abre a reserva, imagem quando não. */
const seat = async (name: string, role: 'button' | 'img' = 'button') =>
  within(await drawing()).getByRole(role, { name: new RegExp(`^${name}\\.`) });
const link = { name: 'Abrir reserva' };

describe('mapa do espaço', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('RF86: lugar vazio aparece livre e abre a reserva do recurso no dia', async () => {
    const { user, router } = await open([]);
    const cabin = await seat('Cabine');

    expect(cabin).toHaveAccessibleName('Cabine. Livre. Livre o dia todo');
    // Sem lista abaixo: a linha do desenho diz o estado da cabine.
    expect(screen.getByText('Livre. Livre o dia todo')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Mapa do espaço' })).not.toBeInTheDocument();
    await user.click(cabin);

    expect(router.state.location.pathname).toBe('/reservas/nova');
    expect(router.state.location.search).toEqual({ recurso: 'c1', data: DAY });
  });

  it('RNF14: o teclado abre a reserva pelo lugar do desenho', async () => {
    const { user, router } = await open([]);
    const cabin = await seat('Cabine');

    // O lugar entra na ordem do Tab; aqui o foco vai direto nele, sem passar pelo menu.
    act(() => {
      cabin.focus();
    });
    expect(cabin).toHaveFocus();
    await user.keyboard('a');
    expect(router.state.location.pathname).not.toBe('/reservas/nova');
    await user.keyboard('{Enter}');

    expect(router.state.location.pathname).toBe('/reservas/nova');
  });

  it('RF22, RF40: ocupado em parte do dia segue livre e não mostra nome escondido', async () => {
    await open([entry('09:00', '10:00')]);

    expect(await seat('Cabine')).toHaveAccessibleName('Cabine. Livre. 09:00–10:00');
  });

  it('RF86: tomado o dia inteiro, fica ocupado, com quem reservou e sem ação', async () => {
    await open([
      entry('08:00', '12:00', { ownerName: 'Lia Souza' }),
      entry('12:00', '18:00', { ownerName: 'Bia' }),
    ]);
    const cabin = await seat('Cabine', 'img');

    expect(cabin).toHaveAccessibleName(
      'Cabine. Ocupado. 08:00–12:00 · Lia Souza. 12:00–18:00 · Bia',
    );
    expect(within(await drawing()).queryByRole('button')).not.toBeInTheDocument();
    // O desenho mostra as iniciais de quem reservou, sobre a cadeira.
    expect(within(cabin).getByText('LS')).toHaveAttribute('data-slot', 'seat-person');
  });

  it('RF40: sem permissão para o nome, o círculo do desenho é genérico', async () => {
    await open([entry('08:00', '18:00')]);
    const cabin = await seat('Cabine', 'img');

    expect(cabin.querySelector('[data-slot="seat-person"]')?.tagName).toBe('svg');
  });

  it('RNF14: a própria reserva é identificada por texto', async () => {
    await open([entry('09:00', '10:00', { mine: true, ownerName: 'Caio' })]);

    expect(await seat('Cabine')).toHaveAccessibleName(
      'Cabine. Sua reserva. 09:00–10:00 · Caio. Ainda há horário livre',
    );
  });

  it('RNF14: com o dia tomado, a própria reserva diz que não há horário', async () => {
    await open([entry('08:00', '18:00', { mine: true, ownerName: 'Caio' })]);

    expect(await seat('Cabine', 'img')).toHaveAccessibleName(/Sem horário livre$/);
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

    // Quem começa depois de outra terminar reaproveita o lugar.
    expect(await seat('Lugar A1')).toHaveAccessibleName(/14:00–15:00 · Bia$/);
    expect(await seat('Lugar A2')).toHaveAccessibleName(/09:00–12:00 · Caio Henrique$/);
    expect(await seat('Lugar A3')).toHaveAccessibleName('Lugar A3. Livre. Livre o dia todo');
    expect(within(await drawing()).getAllByRole('button')).toHaveLength(3);
    expect(within(await drawing()).getByText('A3')).toBeInTheDocument();
    expect(within(await drawing()).getByText('CH')).toBeInTheDocument();

    // Sem lugar em foco, a linha resume; com o mouse em cima, descreve o lugar.
    expect(screen.getByText('3 de 3 lugares com horário livre')).toBeInTheDocument();
    await user.hover(await seat('Lugar A2'));
    expect(
      screen.getByText('Lugar A2. Livre. 09:00–12:00 · Caio Henrique', { selector: 'p' }),
    ).toBeInTheDocument();
    await user.unhover(await seat('Lugar A2'));
    expect(screen.getByText('3 de 3 lugares com horário livre')).toBeInTheDocument();

    await user.click(await seat('Lugar A3'));
    expect(router.state.location.pathname).toBe('/reservas/nova');
  });

  it('RF32: na sala de reunião os lugares são o dono e os participantes, e a reserva é da sala', async () => {
    await open([entry('09:00', '10:00', { seats: 3, ownerName: 'Lia Souza' })], MEETING, DAY, 4);

    expect(await seat('Lugar 1', 'img')).toHaveAccessibleName(/09:00–10:00 · Lia Souza/);
    expect(await seat('Lugar 3', 'img')).toHaveAccessibleName(/09:00–10:00/);
    expect(await seat('Lugar 4', 'img')).toHaveAccessibleName(/Livre o dia todo/);
    expect(within(await drawing()).getByText('LS')).toBeInTheDocument();
    // Uma ação só, para a sala inteira.
    expect(within(await drawing()).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', link)).toHaveLength(1);
  });

  it('RF25: dia que já passou não aparece como livre', async () => {
    await open([], {}, '2020-01-06');

    expect(await seat('Cabine', 'img')).toHaveAccessibleName('Cabine. Encerrado');
    // A legenda só mostra "Encerrado" quando há lugar encerrado.
    expect(
      within(screen.getByRole('list', { name: 'Legenda' })).getByText('Encerrado'),
    ).toBeInTheDocument();
  });

  it('RF25: no próprio dia, o horário que passou não conta como vago', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(`${DAY}T15:00:00-03:00`));
    await open([entry('15:00', '18:00')]);

    expect(await seat('Cabine', 'img')).toHaveAccessibleName(/^Cabine\. Ocupado/);
    expect(
      within(screen.getByRole('list', { name: 'Legenda' })).queryByText('Encerrado'),
    ).toBeNull();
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

    expect(within(await drawing()).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', link)).not.toBeInTheDocument();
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
