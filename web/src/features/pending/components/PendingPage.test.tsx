import { screen, within, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, manager, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';

const pending = {
  reservations: [
    {
      id: 'r1',
      resourceName: 'Sala Aurora',
      ownerName: 'Caio',
      teamName: null,
      startAt: '2027-01-04T12:00:00Z',
      endAt: '2027-01-04T13:00:00Z',
    },
  ],
  transfers: [
    {
      id: 't1',
      userName: 'Lia',
      fromTeamName: 'Produto',
      toTeamName: 'Dados',
      requestedByName: 'Gui',
    },
  ],
  managerRequests: [
    { id: 'm1', type: 'handover', teamName: 'Dados', fromManagerName: 'Gui', toManagerName: 'Bia' },
    { id: 'm2', type: 'join', teamName: 'Produto', fromManagerName: 'Gui', toManagerName: 'Bia' },
  ],
};

describe('tela de pendências', () => {
  it('UC29, RF84: reúne os três tipos e marca a reserva sem gerente', async () => {
    fakeApi({ '/pending': pending });
    await renderRoute('/pendencias');

    expect(await screen.findByText(/sem gerente/)).toBeInTheDocument();
    expect(screen.getByText(/Produto → Dados/)).toBeInTheDocument();
    expect(screen.getByText(/quer passar a equipe para/)).toBeInTheDocument();
    expect(screen.getByText(/quer integrar/)).toBeInTheDocument();
  });

  it('UC16, UC08, RF62: aceita e recusa com motivo', async () => {
    const calls = fakeApi({ '/pending': pending });
    const { user } = await renderRoute('/pendencias');

    await user.click(await screen.findByRole('button', { name: 'Aceitar Sala Aurora de Caio' }));
    await user.click(screen.getByRole('button', { name: 'Recusar transferência de Lia' }));
    await user.click(screen.getByRole('button', { name: 'Voltar' }));
    await user.click(screen.getByRole('button', { name: 'Recusar transferência de Lia' }));
    await user.type(screen.getByLabelText('Motivo da recusa de transferência de Lia'), 'Depois');
    await user.click(screen.getByRole('button', { name: 'Confirmar recusa' }));
    await user.click(screen.getByRole('button', { name: 'Recusar pedido da equipe Produto' }));
    await user.click(screen.getAllByRole('button', { name: 'Confirmar recusa' }).at(-1) as Element);

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'POST', path: '/reservations/r1/approve', body: null },
        { method: 'POST', path: '/team-transfers/t1/refuse', body: { reason: 'Depois' } },
        { method: 'POST', path: '/team-manager-requests/m2/refuse', body: {} },
      ]);
    });
  });

  it('RF73: mostra a recusa da API', async () => {
    fakeApi(
      { '/pending': pending },
      { 'POST /reservations/r1/approve': () => refuse('APPROVAL_DEADLINE_PASSED') },
    );
    const { user } = await renderRoute('/pendencias');

    await user.click(await screen.findByRole('button', { name: 'Aceitar Sala Aurora de Caio' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('prazo de aprovação');
  });

  it('RF60: filtra por tipo pela URL', async () => {
    const calls = fakeApi({ '/pending': { reservations: [], transfers: [], managerRequests: [] } });
    const { user, router } = await renderRoute('/pendencias?tipo=nada');
    expect(await screen.findByText('Nada para aprovar.')).toBeInTheDocument();

    for (const type of ['transfers', 'managerRequests', 'reservations', '']) {
      await user.selectOptions(screen.getByLabelText('Filtrar por tipo'), type);
      await waitFor(() => {
        expect(router.state.location.search).toEqual(type ? { tipo: type } : {});
      });
    }
    expect(calls.map((c) => c.path)).toContain('/pending/transfers?page=1');
  });
});

describe('filtro por datas', () => {
  it('RF90: o período é escolhido no calendário e vai para a URL e a API', async () => {
    const calls = fakeApi({ '/pending': pending });
    const { user, router, queryClient } = await renderRoute('/pendencias?de=2030-01-07');
    const dates = () => within(screen.getByRole('group', { name: 'Datas' }));

    expect(await screen.findByText('A partir de 07 de janeiro de 2030.')).toBeInTheDocument();
    // O calendário é recriado a cada leitura que chega: clicar só com a tela parada.
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0);
    });
    await user.click(dates().getByRole('button', { name: /(^|\D)9 de janeiro de 2030/ }));

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ de: '2030-01-07', ate: '2030-01-09' });
    });
    expect(
      screen.getByText('De 07 de janeiro de 2030 até 09 de janeiro de 2030.'),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(calls.map((call) => call.path).join()).toContain('to=2030-01-09');
    });
  });

  it('RF90: só com o fim na URL, mostra até quando', async () => {
    fakeApi({ '/pending': pending });
    await renderRoute('/pendencias?ate=2030-01-09');

    expect(await screen.findByText('Até 09 de janeiro de 2030.')).toBeInTheDocument();
  });
});

describe('pendências do gerente', () => {
  const teams = [
    { id: 't1', name: 'Produto', managers: [], members: [] },
    { id: 't2', name: 'Dados', managers: [], members: [] },
  ];

  it('UC29, RF58: com mais de uma equipe, filtra por equipe', async () => {
    const calls = fakeApi({ '/pending': pending, '/teams': teams }, {}, manager);
    const { user } = await renderRoute('/pendencias');

    await user.selectOptions(await screen.findByLabelText('Filtrar por equipe'), 't2');
    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain('/pending/reservations?teamId=t2&page=1');
    });
    await user.selectOptions(screen.getByLabelText('Filtrar por equipe'), '');
    expect(screen.getByLabelText('Filtrar por equipe')).toHaveValue('');
  });

  it('RF58: com uma equipe só, não há o filtro', async () => {
    const calls = fakeApi({ '/pending': pending, '/teams': teams.slice(0, 1) }, {}, manager);
    const { queryClient } = await renderRoute('/pendencias');

    expect(await screen.findByText(/Produto → Dados/)).toBeInTheDocument();
    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain('/teams/options');
      expect(queryClient.isFetching()).toBe(0);
    });
    expect(screen.queryByLabelText('Filtrar por equipe')).not.toBeInTheDocument();
  });

  it('RF58: equipe da URL que já não é sua é ignorada', async () => {
    const calls = fakeApi({ '/pending': pending, '/teams': teams.slice(0, 1) }, {}, manager);
    const { queryClient } = await renderRoute('/pendencias?equipe=zzz');

    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain('/pending/reservations?page=1');
      expect(queryClient.isFetching()).toBe(0);
    });
    expect(await screen.findByText(/Produto → Dados/)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('RF58: sem a lista de equipes, mostra o erro e todas as pendências', async () => {
    const calls = fakeApi(
      { '/pending': pending, '/teams': refuse('INTERNAL_ERROR', 500) },
      {},
      manager,
    );
    await renderRoute('/pendencias?equipe=t1');

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível');
    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain('/pending/reservations?page=1');
    });
    expect(await screen.findByText(/Produto → Dados/)).toBeInTheDocument();
  });
});
