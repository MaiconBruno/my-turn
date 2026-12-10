import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, manager, refuse } from '@/test/admin';
import { renderRoute } from '@/test/render';
import { booking, camera, car, me, meeting, room, resource } from '@/test/reservations';

const teams = [
  { id: 't1', name: 'Dados', managers: [], members: [] },
  { id: 't2', name: 'Produto', managers: [], members: [] },
];
const mine = [
  booking(),
  meeting({ id: 'r2', owner: { id: 'p1', name: 'Lia' }, participating: true }),
];

describe('minhas reservas e reservas da equipe', () => {
  it('UC20, RF38: lista as próprias e identifica a participação', async () => {
    const calls = fakeApi({ '/reservations/mine': mine }, {}, me);
    const { user } = await renderRoute('/reservas');

    expect(await screen.findByText(/participação \(reserva de Lia\)/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Mostrar')).not.toBeInTheDocument();
    // RF77: pedir as equipes daria 403 e geraria recusa na auditoria.
    expect(calls.map((call) => call.path)).not.toContain('/teams/options');

    await user.selectOptions(screen.getByLabelText('Período'), 'past');
    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain('/reservations/mine?scope=past&page=1');
    });
  });

  it('UC21, RF39, RF58: o gerente vê as da equipe e filtra', async () => {
    const calls = fakeApi(
      { '/reservations/mine': [], '/reservations/team': mine, '/teams': teams },
      {},
      manager,
    );
    const { user, router } = await renderRoute('/reservas');
    expect(await screen.findByText('Nenhuma reserva neste período.')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Mostrar'), 'team');
    const list = await screen.findByRole('list', { name: 'Reservas da equipe' });
    expect(within(list).getByText('Confirmada')).toBeInTheDocument();
    expect(screen.getByText('Caio')).toBeInTheDocument();
    await user.selectOptions(await screen.findByLabelText('Filtrar por equipe'), 't2');

    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain(
        '/reservations/team?scope=upcoming&page=1&teamId=t2',
      );
    });
    await user.selectOptions(screen.getByLabelText('Período'), 'past');
    await waitFor(() => {
      expect(router.state.location.search).toEqual({
        lista: 'equipe',
        periodo: 'anteriores',
        equipe: 't2',
      });
    });
  });

  it('UC20: a página inicial mostra as próximas reservas que continuam de pé', async () => {
    fakeApi({ '/reservations/mine': [...mine, booking({ id: 'r3', status: 'canceled' })] }, {}, me);
    await renderRoute('/');

    expect(await screen.findAllByRole('link', { name: /^Abrir/ })).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Nova reserva' })).toBeInTheDocument();
  });

  it('RNF35: mostra 10 reservas por página, e a página fica na URL', async () => {
    const many = Array.from({ length: 12 }, (_, index) => booking({ id: `r${String(index)}` }));
    const calls = fakeApi({ '/reservations/mine': many }, {}, me);
    const { user, router } = await renderRoute('/reservas');

    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Abrir/ })).toHaveLength(10);
    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /^Abrir/ })).toHaveLength(2);
    });
    expect(router.state.location.search).toEqual({ pagina: 2 });
    expect(calls.map((call) => call.path)).toContain('/reservations/mine?scope=upcoming&page=2');

    // Filtro novo volta para a primeira página.
    await user.selectOptions(screen.getByLabelText('Situação'), 'confirmed');
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ situacao: 'confirmed' });
    });
  });

  it('RF90: categoria, recurso e período vão para a API e dá para limpar', async () => {
    const calls = fakeApi({ '/reservations/mine': [], '/resources': [room, camera] }, {}, me);
    const { user, router } = await renderRoute('/reservas?de=2030-01-07&ate=2030-01-08');

    await user.selectOptions(await screen.findByLabelText('Categoria'), 'room');
    await user.selectOptions(screen.getByLabelText('Recurso'), room.id);

    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain(
        `/reservations/mine?category=room&resourceId=${room.id}&from=2030-01-07&to=2030-01-08&scope=upcoming&page=1`,
      );
    });
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    await waitFor(() => {
      expect(router.state.location.search).toEqual({});
    });
  });

  it('UC13: o colaborador consulta os recursos por categoria', async () => {
    const calls = fakeApi(
      { '/resources': [{ ...room, description: 'Com projetor' }, camera] },
      {},
      me,
    );
    const { user, router } = await renderRoute('/recursos');

    await user.click(await screen.findByRole('button', { name: 'Salas: 1 recurso' }));
    expect(await screen.findByText('Com projetor')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver agenda de Sala Aurora' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cadastrar recurso' })).not.toBeInTheDocument();
    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain('/resources?category=room&page=1');
    });
    expect(router.state.location.search).toEqual({ categoria: 'room' });
    await user.click(screen.getByRole('button', { name: '‹ Voltar às categorias' }));
    expect(
      await screen.findByRole('button', { name: 'Equipamentos: 1 recurso' }),
    ).toBeInTheDocument();
  });
});

describe('agenda do recurso', () => {
  const entry = (extra: object) => ({
    startAt: '2030-01-07T12:00:00Z',
    endAt: '2030-01-07T13:00:00Z',
    quantity: null,
    reservation: null,
    ...extra,
  });
  const agenda = {
    resource: room,
    businessHours: [{ weekday: 1, opensAt: '08:00', closesAt: '18:00' }],
    entries: [
      entry({}),
      entry({
        startAt: '2030-01-07T14:00:00Z',
        endAt: '2030-01-07T15:00:00Z',
        quantity: 2,
        reservation: { id: 'r1', status: 'pending', ownerName: 'Caio', participating: true },
      }),
    ],
  };

  it('UC13, RF22, RF40: mostra "Ocupado" ou o nome, conforme a API devolveu', async () => {
    const calls = fakeApi({ '/resources/s1/agenda': agenda }, {}, me);
    const { user, router } = await renderRoute('/recursos/s1?data=2030-01-07');

    expect(await screen.findByText('Ocupado')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Caio (você participa) · 2 un.' })).toBeInTheDocument();
    // O estado da reserva aparece num selo ao lado do nome (StatusBadge), não no nome do link.
    expect(screen.getByText('Aguardando aprovação')).toBeInTheDocument();
    // RF86: sala se reserva no mapa, com data e horário; o cartão não leva a outra tela.
    expect(screen.queryByRole('link', { name: 'Reservar' })).not.toBeInTheDocument();
    expect(calls.map((call) => call.path)).toContain(
      '/resources/s1/agenda?from=2030-01-06&to=2030-01-12',
    );

    await user.click(screen.getByRole('button', { name: 'Dia' }));
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ visao: 'dia', data: '2030-01-07' });
    });
  });

  it('RF87: a agenda da mesa compartilhada conta os lugares livres', async () => {
    const table = resource('m1', 'Mesa', {
      category: 'workstation',
      occupancyMode: 'shared_seats',
      capacity: 4,
    });
    // Reserva de mesa não tem quantidade: cada uma conta um lugar.
    const taken = { quantity: null, reservation: null };
    const entries = [
      { startAt: '2030-01-07T12:00:00Z', endAt: '2030-01-07T14:00:00Z', ...taken },
      { startAt: '2030-01-07T13:00:00Z', endAt: '2030-01-07T15:00:00Z', ...taken },
    ];
    fakeApi({ '/resources/m1/agenda': { ...agenda, resource: table, entries } }, {}, me);
    await renderRoute('/recursos/m1?data=2030-01-07&visao=dia');

    expect(await screen.findByText('2 de 4 livres')).toBeInTheDocument();
  });

  it('ADR 0019: a tela do recurso mostra só a agenda', async () => {
    fakeApi({ '/resources/s1/agenda': agenda }, {}, me);
    await renderRoute('/recursos/s1?data=2030-01-07');

    expect(await screen.findByRole('region', { name: 'Agenda' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Recurso' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Escolher data' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Mapa do espaço' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Reservar' })).not.toBeInTheDocument();
  });

  it('UC14: o cartão do recurso resume tipo, local, capacidade e descrição, com o calendário', async () => {
    const resource = { ...room, location: '2º andar', capacity: 6, description: 'Com TV' };
    fakeApi({ '/resources': [resource], '/resources/s1/agenda': { ...agenda, resource } }, {}, me);
    await renderRoute('/reservas/nova?recurso=s1&data=2030-01-07');

    const card = await screen.findByRole('region', { name: 'Recurso' });
    expect(within(card).getByText('Sala')).toBeInTheDocument();
    expect(within(card).getByText('2º andar')).toBeInTheDocument();
    expect(within(card).getByText('Até 6 pessoas')).toBeInTheDocument();
    expect(within(card).getByText('Com TV')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Escolher data' })).getByRole('grid', {
        name: 'janeiro 2030',
      }),
    ).toBeInTheDocument();
  });

  it('UC14: veículo e equipamento mostram placa, modelo e unidades, sem mapa', async () => {
    const resources = [
      ['v1', { ...car, plate: 'ABC1D23', model: 'Gol 1.0' }, ['Placa ABC1D23', 'Gol 1.0']],
      ['q1', camera, ['4 unidades']],
    ] as const;
    for (const [id, resource, texts] of resources) {
      fakeApi({ '/resources': [resource] }, {}, me);
      const { unmount } = await renderRoute(`/reservas/nova?recurso=${id}`);
      const card = await screen.findByRole('region', { name: 'Recurso' });
      for (const text of texts) expect(within(card).getByText(text)).toBeInTheDocument();
      expect(screen.queryByRole('group', { name: 'Mapa do espaço' })).not.toBeInTheDocument();
      unmount();
    }
  });

  it('UC13: o catálogo mostra os recursos em cartões, com singular e plural certos', async () => {
    fakeApi(
      {
        '/resources': [
          { ...room, capacity: 1 },
          { ...camera, quantity: 1 },
        ],
      },
      {},
      me,
    );
    const { user } = await renderRoute('/recursos');

    await user.click(await screen.findByRole('button', { name: 'Salas: 1 recurso' }));
    expect(await screen.findByText('Até 1 pessoa')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '‹ Voltar às categorias' }));
    await user.click(await screen.findByRole('button', { name: 'Equipamentos: 1 recurso' }));
    expect(await screen.findByText('1 unidade')).toBeInTheDocument();
  });

  it('UC13: mostra o recurso que não existe', async () => {
    fakeApi({ '/resources/zz/agenda': refuse('RESOURCE_NOT_FOUND', 404) }, {}, me);
    await renderRoute('/recursos/zz?visao=nada&data=ontem');

    expect(await screen.findByRole('alert')).toHaveTextContent('Recurso não encontrado.');
  });
});
