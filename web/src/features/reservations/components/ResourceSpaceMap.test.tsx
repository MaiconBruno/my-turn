import { screen, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { messageFor } from '@/lib/errors';
import { fakeApi, manager, refuse, writesOf } from '@/test/admin';
import { server } from '@/test/msw/server';
import { renderRoute } from '@/test/render';
import { me, people, resource } from '@/test/reservations';

// 2030-01-07 é segunda-feira; o funcionamento do exemplo é das 08:00 às 18:00.
const DAY = '2030-01-07';
const PERIOD = 'inicio=10:00&fim=11:00';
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
const created =
  (status = 'confirmed') =>
  () =>
    HttpResponse.json({ id: 'r1', status, version: 1 });

interface Options {
  extra?: object;
  date?: string;
  total?: number;
  query?: string;
  user?: object;
  writes?: Record<string, () => Response>;
}

function open(entries: object[], options: Options = {}) {
  const { extra = {}, date = DAY, total = 1, query = PERIOD, user = me, writes = {} } = options;
  const calls = fakeApi(
    {
      '/resources/c1/agenda': agenda(extra),
      '/resources/c1/occupancy': { total, entries },
      '/resources': [agenda(extra).resource],
      '/reservations/people': people,
    },
    writes,
    user,
  );
  return { calls, rendered: renderRoute(`/reservas/nova?recurso=c1&data=${date}&${query}`) };
}
const drawing = () => screen.findByRole('group', { name: 'Mapa do espaço' });
/** A cadeira do desenho, pelo nome do lugar. */
const seat = async (name: string) =>
  within(await drawing()).getByRole('img', { name: new RegExp(`^${name}\\.`) });
const reserve = (name = 'Reservar das 10:00 às 11:00') => screen.findByRole('button', { name });
const confirm = () => screen.findByRole('button', { name: 'Confirmar reserva' });

describe('mapa do espaço com reserva no período', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('RF86: sem horário o mapa não aparece; com início e fim, aparece e vai para a URL', async () => {
    const { rendered } = open([], { query: '' });
    const { user, router } = await rendered;

    expect(
      await screen.findByText(
        'Escolha o início e o fim, abaixo do calendário, para ver o que está livre nesse horário.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Funcionamento neste dia: 08:00 às 18:00.')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Mapa do espaço' })).not.toBeInTheDocument();
    // ADR 0018: início e fim ficam com o calendário; o mapa tem só a data como título.
    const card = screen.getByRole('region', { name: 'Escolher data' });
    expect(within(card).getByLabelText('Início')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '07 de janeiro de 2030' })).toBeInTheDocument();

    await user.type(within(card).getByLabelText('Início'), '10:00');
    await user.type(within(card).getByLabelText('Fim'), '11:00');

    expect(await drawing()).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '07 de janeiro de 2030 · 10:00 às 11:00' }),
    ).toBeInTheDocument();
    expect(router.state.location.search).toMatchObject({ inicio: '10:00', fim: '11:00' });
    // FE-23: do passo 4 volta ao 3, sem o período; do 3, aos recursos de "Nova reserva".
    await user.click(screen.getByRole('button', { name: '‹ Voltar à data e horário' }));
    await user.click(await screen.findByRole('button', { name: '‹ Voltar aos recursos' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Nova reserva' }),
    ).toBeInTheDocument();
  });

  it('RF23: fim antes do início avisa e não mostra o mapa', async () => {
    open([], { query: 'inicio=11:00&fim=10:00' });

    expect(await screen.findByText('O fim precisa ser depois do início.')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Mapa do espaço' })).not.toBeInTheDocument();
  });

  it('RF86: horário fora do formato na URL é ignorado', async () => {
    open([], { query: 'inicio=25:00&fim=11:00' });

    expect(await screen.findByLabelText('Início')).toHaveValue('');
    expect(screen.queryByRole('group', { name: 'Mapa do espaço' })).not.toBeInTheDocument();
  });

  it('UC14, RF86: cabine livre no período reserva ali mesmo, sem trocar de tela', async () => {
    const { calls, rendered } = open([entry('08:00', '09:00', { ownerName: 'Bia' })], {
      writes: { 'POST /reservations': created() },
    });
    const { user, router } = await rendered;

    // O que ocupa outro horário do dia não ocupa a cabine agora.
    expect(await seat('Cabine')).toHaveAccessibleName('Cabine. Livre');
    expect(screen.queryByRole('link', { name: 'Reservar' })).not.toBeInTheDocument();
    await user.click(await reserve());
    await user.click(await confirm());

    expect(await screen.findByText('Reserva confirmada.')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/reservas/nova');
    expect(writesOf(calls)).toEqual([
      {
        method: 'POST',
        path: '/reservations',
        body: {
          commandId: expect.any(String) as string,
          resourceId: 'c1',
          startAt: `${DAY}T10:00:00-03:00`,
          endAt: `${DAY}T11:00:00-03:00`,
        },
      },
    ]);
  });

  it('UC14: o popup resume a reserva e voltar não grava nada', async () => {
    const { calls, rendered } = open([], { extra: MEETING, total: 4 });
    const { user } = await rendered;

    await user.type(await screen.findByLabelText('Participantes'), 'li');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));
    await user.click(await reserve());

    const dialog = await screen.findByRole('alertdialog', { name: 'Confirmar reserva?' });
    expect(dialog).toHaveTextContent('07 de janeiro de 2030, das 10:00 às 11:00');
    expect(within(dialog).getByText('Lia')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Voltar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(writesOf(calls)).toEqual([]);
  });

  it('UC15: a sala aceita participantes só até a capacidade, e dá para remover', async () => {
    const { rendered } = open([], { extra: { ...MEETING, capacity: 3 }, total: 3 });
    const { user } = await rendered;

    await user.type(await screen.findByLabelText('Participantes'), 'li');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));
    await user.type(screen.getByLabelText('Participantes'), 'bi');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Bia (sem equipe)' }));
    expect(screen.getByText('Não há mais lugares na sala.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remover Bia' }));

    expect(screen.getByLabelText('Participantes')).toBeInTheDocument();
  });

  it('RF26: ocupada no período, a cabine mostra quem reservou e não aceita reserva', async () => {
    open([entry('10:30', '12:00', { ownerName: 'Lia Souza' })]);
    const cabinSeat = await seat('Cabine');

    expect(cabinSeat).toHaveAccessibleName('Cabine. Ocupado. 10:30–12:00 · Lia Souza');
    expect(within(cabinSeat).getByText('LS')).toHaveAttribute('data-slot', 'seat-person');
    expect(screen.getByText('Sem lugar livre nesse horário.')).toBeInTheDocument();
    expect(await reserve()).toBeDisabled();
  });

  it('RF40: sem permissão para o nome, o círculo do desenho é genérico', async () => {
    open([entry('10:00', '11:00')]);
    const cabinSeat = await seat('Cabine');

    expect(cabinSeat.querySelector('[data-slot="seat-person"]')?.tagName).toBe('svg');
  });

  it('RNF14: a própria reserva no período é identificada por texto', async () => {
    open([entry('10:00', '11:00', { mine: true, ownerName: 'Caio' })]);

    expect(await seat('Cabine')).toHaveAccessibleName('Cabine. Sua reserva. 10:00–11:00 · Caio');
  });

  it('RF87: a mesa mostra os lugares tomados no período e reserva sem escolher lugar', async () => {
    const { calls, rendered } = open(
      [
        entry('09:00', '10:30', { ownerName: 'Caio Henrique' }),
        entry('14:00', '15:00', { ownerName: 'Bia' }),
      ],
      { extra: TABLE, total: 3, writes: { 'POST /reservations': created() } },
    );
    const { user } = await rendered;

    expect(await seat('Lugar A1')).toHaveAccessibleName(
      'Lugar A1. Ocupado. 09:00–10:30 · Caio Henrique',
    );
    expect(within(await drawing()).getByText('CH')).toBeInTheDocument();
    // Bia reservou à tarde: não conta no período.
    expect(await seat('Lugar A2')).toHaveAccessibleName('Lugar A2. Livre');
    expect(screen.getByText('2 de 3 lugares livres')).toBeInTheDocument();
    // ADR 0016: o lugar não se escolhe; nenhuma cadeira é botão.
    expect(within(await drawing()).queryByRole('button')).not.toBeInTheDocument();
    expect(
      screen.getByText('A reserva ocupa um dos lugares livres da mesa; o lugar não é marcado.'),
    ).toBeInTheDocument();

    await user.click(await reserve());
    await user.click(await confirm());
    expect(await screen.findByText('Reserva confirmada.')).toBeInTheDocument();
    expect(writesOf(calls)).toHaveLength(1);
  });

  it('RF87: mesa sem reserva no período tem todos os lugares livres', async () => {
    open([], { extra: TABLE, total: 3 });

    expect(await screen.findByText('3 de 3 lugares livres')).toBeInTheDocument();
    expect(await reserve()).toBeEnabled();
  });

  it.each([
    [8, false],
    [9, true],
  ])('RNF14: com %i lugares a mesa em pé é %s', async (total, vertical) => {
    open([entry('10:00', '11:00', { mine: true })], {
      extra: { ...TABLE, capacity: total },
      total,
    });

    const [, , width, height] = ((await drawing()).getAttribute('viewBox') ?? '')
      .split(' ')
      .map(Number) as [number, number, number, number];
    expect(height > width).toBe(vertical);
    // Todos os lugares continuam no desenho, com o rótulo.
    expect(await seat(`Lugar A${String(total)}`)).toHaveAccessibleName(
      `Lugar A${String(total)}. Livre`,
    );
  });

  it('RNF14: na mesa em pé o notebook fica virado para a cadeira, sobre o tampo', async () => {
    open([entry('10:00', '11:00', { mine: true })], { extra: { ...TABLE, capacity: 9 }, total: 9 });

    const notebook = (await drawing()).querySelector('g[transform*="rotate"] rect')?.parentElement;
    expect(notebook).toHaveAttribute('transform', expect.stringContaining('131.5'));
    expect(notebook).toHaveAttribute('transform', expect.stringContaining('rotate(90)'));
  });

  it('RNF14: sala de reunião grande também fica em pé', async () => {
    open([], { extra: { ...MEETING, capacity: 12 }, total: 12 });

    expect(await drawing()).toHaveAttribute('viewBox', '0 0 290 590');
  });

  it('RF87: mesa cheia no período não aceita reserva', async () => {
    open([entry('09:00', '12:00'), entry('10:00', '11:00'), entry('10:30', '11:30')], {
      extra: TABLE,
      total: 3,
    });

    expect(await screen.findByText('Sem lugar livre nesse horário.')).toBeInTheDocument();
    expect(await reserve()).toBeDisabled();
  });

  it('RF31, RF32: na sala de reunião livre, escolhe participantes e a reserva vai para aprovação', async () => {
    const { calls, rendered } = open([], {
      extra: MEETING,
      total: 4,
      writes: { 'POST /reservations': created('pending') },
    });
    const { user } = await rendered;

    // A reserva é da sala: as cadeiras não se escolhem.
    expect(within(await drawing()).queryByRole('button')).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Participantes'), 'li');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));
    await user.click(await reserve());
    await user.click(await confirm());

    expect(await screen.findByText('Reserva enviada para aprovação.')).toBeInTheDocument();
    expect(writesOf(calls)[0]?.body).toMatchObject({ participantIds: ['p1'] });
  });

  it('RF32: as cadeiras acompanham o dono e os participantes, até a capacidade', async () => {
    const { rendered } = open([], { extra: { ...MEETING, capacity: 3 }, total: 3 });
    const { user } = await rendered;

    // Só o dono.
    expect(await seat('Lugar 1')).toHaveAccessibleName('Lugar 1. Nesta reserva, a confirmar. Caio');
    expect(await seat('Lugar 2')).toHaveAccessibleName('Lugar 2. Livre');
    expect(screen.getByText('2 de 3 lugares livres')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Participantes'), 'li');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));
    expect(await seat('Lugar 2')).toHaveAccessibleName('Lugar 2. Nesta reserva, a confirmar. Lia');
    await user.type(screen.getByLabelText('Participantes'), 'bi');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Bia (sem equipe)' }));

    // Capacidade cheia: a reserva continua possível.
    expect(screen.getByText('0 de 3 lugares livres')).toBeInTheDocument();
    expect(await reserve()).toBeEnabled();
    expect(
      within(screen.getByRole('list', { name: 'Legenda' })).getByText('Nesta reserva, a confirmar'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remover Bia' }));
    expect(await seat('Lugar 3')).toHaveAccessibleName('Lugar 3. Livre');
  });

  it('RF24: em nome de outra pessoa, a cadeira do dono é dela', async () => {
    const { rendered } = open([], { extra: MEETING, total: 4, user: manager });
    const { user } = await rendered;

    await user.type(await screen.findByLabelText('Reservar em nome de (opcional)'), 'li');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));

    expect(await seat('Lugar 1')).toHaveAccessibleName('Lugar 1. Nesta reserva, a confirmar. Lia');
  });

  it('RF32: quem vira o dono sai dos participantes e ocupa uma cadeira só', async () => {
    const { calls, rendered } = open([], {
      extra: MEETING,
      total: 4,
      user: manager,
      writes: { 'POST /reservations': created('pending') },
    });
    const { user } = await rendered;

    await user.type(await screen.findByLabelText('Participantes'), 'li');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));
    await user.type(screen.getByLabelText('Reservar em nome de (opcional)'), 'li');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));

    expect(await seat('Lugar 2')).toHaveAccessibleName('Lugar 2. Livre');
    await user.type(screen.getByLabelText('Participantes'), 'li');
    await screen.findByRole('button', { name: 'Adicionar Bia (sem equipe)' });
    expect(screen.queryByRole('button', { name: 'Adicionar Lia (Dados)' })).not.toBeInTheDocument();
    await user.click(await reserve());
    await user.click(await confirm());

    await screen.findByText('Reserva enviada para aprovação.');
    expect(writesOf(calls)[0]?.body).toMatchObject({ ownerId: 'p1', participantIds: [] });
  });

  it('RF32: com reserva no período, a sala de reunião fica toda ocupada', async () => {
    open([entry('10:00', '11:00', { seats: 2, ownerName: 'Lia Souza' })], {
      extra: MEETING,
      total: 4,
    });

    expect(await seat('Lugar 1')).toHaveAccessibleName('Lugar 1. Ocupado. 10:00–11:00 · Lia Souza');
    expect(await seat('Lugar 4')).toHaveAccessibleName('Lugar 4. Ocupado');
    expect(screen.queryByLabelText('Participantes')).not.toBeInTheDocument();
    expect(await reserve()).toBeDisabled();
  });

  it('RF24: o gerente pode reservar em nome de outra pessoa', async () => {
    open([], { user: manager });

    expect(await screen.findByLabelText('Reservar em nome de (opcional)')).toBeInTheDocument();
  });

  it('RF26: a recusa da API aparece no mapa', async () => {
    const { rendered } = open([], {
      writes: { 'POST /reservations': () => refuse('PERSON_CONFLICT', 409) },
    });
    const { user } = await rendered;

    await user.click(await reserve());
    await user.click(await confirm());

    expect(await screen.findByRole('alert')).toHaveTextContent(messageFor('PERSON_CONFLICT'));
  });

  it('RF25: horário que já passou fica encerrado, sem reserva', async () => {
    open([], { date: '2020-01-06' });

    expect(await seat('Cabine')).toHaveAccessibleName('Cabine. Encerrado');
    expect(screen.getByText('Esse horário já passou. Escolha outro.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Reservar das/ })).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Legenda' })).getByText('Encerrado'),
    ).toBeInTheDocument();
  });

  it('RF80: conta bloqueada vê o aviso no lugar do botão', async () => {
    open([], { user: { ...me, isBlocked: true } });

    expect(await screen.findByText(messageFor('USER_BLOCKED'))).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Reservar das/ })).not.toBeInTheDocument();
  });

  it('RNF16: mostra carregando enquanto a ocupação não chega', async () => {
    fakeApi({ '/resources': [agenda().resource], '/resources/c1/agenda': agenda() }, {}, me);
    server.use(
      http.get('/api/resources/c1/occupancy', async () => {
        await delay('infinite');
      }),
    );
    await renderRoute(`/reservas/nova?recurso=c1&data=${DAY}&${PERIOD}`);
    const card = await screen.findByRole('region', {
      name: '07 de janeiro de 2030 · 10:00 às 11:00',
    });

    // Primeiro chega a agenda (campos do período); a ocupação é que não chega.
    await screen.findByLabelText('Início');
    expect(await within(card).findByText('Carregando…')).toBeInTheDocument();
  });

  it('RF25: dia sem funcionamento aparece como fechado', async () => {
    open([], { date: '2030-01-06' });

    expect(await screen.findByText('Fechado neste dia.')).toBeInTheDocument();
    expect(screen.getByText('Fechado neste dia: escolha outra data.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Início')).not.toBeInTheDocument();
  });

  it('RNF16: mostra o erro da leitura de ocupação', async () => {
    fakeApi(
      {
        '/resources': [agenda().resource],
        '/resources/c1/agenda': agenda(),
        '/resources/c1/occupancy': refuse('RESOURCE_NOT_FOUND', 404),
      },
      {},
      me,
    );
    await renderRoute(`/reservas/nova?recurso=c1&data=${DAY}&${PERIOD}`);

    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('ADR 0020: veículo não tem mapa do espaço; escolhe os dias no calendário', async () => {
    open([], { extra: { category: 'vehicle', capacity: 5 } });

    expect(await screen.findByRole('region', { name: 'Escolher data' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Mapa do espaço' })).not.toBeInTheDocument();
  });
});
