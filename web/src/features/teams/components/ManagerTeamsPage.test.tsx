import { screen, waitFor, within } from '@testing-library/react';
import { delay, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { fakeApi, manager, refuse, writesOf } from '@/test/admin';
import { server } from '@/test/msw/server';
import { renderRoute } from '@/test/render';

const teams = [
  {
    id: 't1',
    name: 'Produto',
    managers: [{ id: 'manager', name: 'Marina', email: 'marina@falqon.test' }],
    members: [{ id: 'caio', name: 'Caio', email: 'ca***@falqon.test' }],
  },
];
const reads = {
  '/teams': teams,
  '/users': [
    { id: 'solta', name: 'Solta', isBlocked: false },
    { id: 'presa', name: 'Presa', isBlocked: true },
  ],
  '/teams/directory': [
    { id: 't1', name: 'Produto' },
    { id: 't2', name: 'Operações' },
    { id: 't3', name: 'Dados' },
  ],
  '/team-transfers': [
    { id: 'tr1', userName: 'Rui', fromTeamName: 'Operações', toTeamName: 'Produto' },
  ],
  '/team-transfers/candidates': [
    { id: 'caio', name: 'Caio', team: { id: 't1', name: 'Produto' } },
    { id: 'lia', name: 'Lia', team: { id: 't2', name: 'Operações' } },
  ],
  '/team-manager-requests': [
    { id: 'p1', type: 'join', teamName: 'Produto', toManagerName: 'Otávio' },
    { id: 'p2', type: 'handover', teamName: 'Produto', toManagerName: 'Rafa' },
  ],
  '/team-manager-requests/candidates': [{ id: 'otavio', name: 'Otávio' }],
};
const region = async (name: string) => within(await screen.findByRole('region', { name }));
const open = (writes = {}, data: object = reads, path = '/equipes?equipe=t1') => {
  const calls = fakeApi(data as typeof reads, writes, manager);
  return renderRoute(path).then((rendered) => ({ ...rendered, calls }));
};
/** A lista de equipes, com o cadastro, as transferências e os pedidos enviados. */
const list = (writes = {}, data: object = reads) => open(writes, data, '/equipes');

describe('tela de equipes do gerente', () => {
  it('UC25, RF54: cria equipe só com o nome', async () => {
    const { user, calls } = await list();
    const submit = await screen.findByRole('button', { name: 'Criar equipe' });

    expect(screen.queryByLabelText('Gerente')).not.toBeInTheDocument();
    await user.click(submit);
    expect(await screen.findByText('Informe o nome da equipe.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Nome da equipe'), 'Suporte');
    await user.click(submit);

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'POST', path: '/teams', body: { name: 'Suporte' } },
      ]);
    });
  });

  it('UC28, RF52: renomeia e traz quem está sem equipe, sem remover ninguém', async () => {
    const { user, calls } = await open();
    const product = await region('Produto');

    expect(await product.findByText('ca***@falqon.test')).toBeInTheDocument();
    expect(product.queryByRole('button', { name: /Remover/ })).not.toBeInTheDocument();
    expect(product.queryByRole('option', { name: 'Presa' })).not.toBeInTheDocument();
    await user.click(product.getByRole('button', { name: 'Editar nome da equipe' }));
    await user.type(product.getByLabelText('Nome da equipe'), ' Digital');
    await user.click(product.getByRole('button', { name: 'Salvar' }));
    await user.selectOptions(product.getByLabelText('Adicionar colaborador sem equipe'), 'solta');
    // Escolher não grava nada: só o botão adiciona.
    expect(writesOf(calls).map((call) => call.method)).toEqual(['PATCH']);
    await user.click(product.getByRole('button', { name: 'Adicionar' }));

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'PATCH', path: '/teams/t1', body: { name: 'Produto Digital' } },
        { method: 'POST', path: '/teams/t1/members', body: { userId: 'solta' } },
      ]);
    });
  });

  it('UC28, RNF32: ao salvar ou cancelar o nome, o foco volta ao lápis', async () => {
    const { user } = await open();
    const product = await region('Produto');
    const pencil = () => product.getByRole('button', { name: 'Editar nome da equipe' });

    await user.click(pencil());
    await user.keyboard('{Escape}');
    expect(pencil()).toHaveFocus();

    await user.click(pencil());
    await user.type(product.getByLabelText('Nome da equipe'), ' Digital');
    await user.click(product.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => {
      expect(pencil()).toHaveFocus();
    });
  });

  it('UC26, RF56: pede para integrar ou passar a equipe', async () => {
    const { user, calls } = await open();
    const product = await region('Produto');
    const send = product.getByRole('button', { name: 'Enviar pedido' });
    const to = product.getByLabelText('Gerente que recebe o pedido');

    expect(send).toBeDisabled();
    await user.selectOptions(product.getByLabelText('O que fazer'), 'handover');
    await user.selectOptions(to, 'otavio');
    await user.click(send);

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        {
          method: 'POST',
          path: '/team-manager-requests',
          body: { teamId: 't1', toManagerId: 'otavio', type: 'handover' },
        },
      ]);
    });
    await waitFor(() => {
      expect(to).toHaveValue('');
    });
    expect(await screen.findByText('Pedido enviado.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '‹ Voltar às equipes' }));
    const requests = await region('Pedidos de passagem e integração enviados');
    expect(requests.getByText(/integrar Otávio/)).toBeInTheDocument();
    expect(requests.getByText(/passar a equipe para Rafa/)).toBeInTheDocument();
  });

  it('UC07, RF11: o destino de quem é de fora é uma equipe do gerente', async () => {
    const { user, calls } = await list();
    const transfers = await region('Transferências');
    const who = transfers.getByLabelText('Colaborador a transferir');
    const to = transfers.getByLabelText('Equipe de destino');
    const options = () =>
      within(to)
        .getAllByRole('option')
        .map((one) => one.textContent);

    await transfers.findByRole('option', { name: 'Lia (Operações)' });
    await user.selectOptions(who, 'caio');
    expect(options()).toEqual(['Escolha…', 'Operações', 'Dados']);
    await user.selectOptions(who, 'lia');
    expect(options()).toEqual(['Escolha…', 'Produto']);
    await user.selectOptions(to, 't1');
    await user.click(transfers.getByRole('button', { name: 'Pedir transferência' }));

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'POST', path: '/team-transfers', body: { userId: 'lia', toTeamId: 't1' } },
      ]);
    });
    await waitFor(() => {
      expect(who).toHaveValue('');
    });
  });

  it('UC32, RF67, RF68: cancela o que pediu e mostra a recusa do catálogo', async () => {
    const { user, calls } = await list({
      'POST /team-transfers': () => refuse('TRANSFER_ALREADY_PENDING'),
    });
    const transfers = await region('Transferências');

    await user.click(
      await transfers.findByRole('button', { name: 'Cancelar transferência de Rui' }),
    );
    await transfers.findByRole('option', { name: 'Caio (Produto)' });
    await user.selectOptions(transfers.getByLabelText('Colaborador a transferir'), 'caio');
    await user.selectOptions(transfers.getByLabelText('Equipe de destino'), 't2');
    await user.click(transfers.getByRole('button', { name: 'Pedir transferência' }));

    expect(await transfers.findByRole('alert')).toHaveTextContent('Já existe uma transferência');
    expect(writesOf(calls)[0]).toMatchObject({ path: '/team-transfers/tr1/cancel' });
  });

  it('mostra os estados vazios', async () => {
    await list(
      {},
      {
        ...reads,
        '/teams': [],
        '/team-transfers': [],
        '/team-manager-requests': [],
      },
    );

    expect(await screen.findByText('Você ainda não gerencia nenhuma equipe.')).toBeInTheDocument();
    expect(screen.getByText('Nenhuma transferência aguardando resposta.')).toBeInTheDocument();
    expect(screen.getByText('Nenhum pedido aguardando resposta.')).toBeInTheDocument();
  });

  it('UC26, RF56: integrar não oferece quem já gerencia a equipe', async () => {
    const together = [
      {
        ...teams[0],
        managers: [...(teams[0]?.managers ?? []), { id: 'rafa', name: 'Rafa' }],
        members: [],
      },
    ];
    const { user, calls } = await open(
      {},
      {
        ...reads,
        '/teams': together,
        '/team-manager-requests/candidates': [
          { id: 'otavio', name: 'Otávio' },
          { id: 'rafa', name: 'Rafa' },
        ],
      },
    );
    const product = await region('Produto');
    const type = product.getByLabelText('O que fazer');
    const to = product.getByLabelText('Gerente que recebe o pedido');
    const send = product.getByRole('button', { name: 'Enviar pedido' });

    expect(await product.findByText('Nenhum colaborador.')).toBeInTheDocument();
    await product.findByRole('option', { name: 'Otávio' });
    expect(within(to).queryByRole('option', { name: 'Rafa' })).not.toBeInTheDocument();
    await user.selectOptions(type, 'handover');
    await user.selectOptions(to, 'rafa');
    await user.selectOptions(type, 'join');
    expect(to).toHaveValue('');
    expect(send).toBeDisabled();
    await user.selectOptions(to, 'otavio');
    await user.click(send);

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        {
          method: 'POST',
          path: '/team-manager-requests',
          body: { teamId: 't1', toManagerId: 'otavio', type: 'join' },
        },
      ]);
    });
  });

  it('RF56: a recusa mais nova substitui a anterior no cartão da equipe', async () => {
    const { user } = await open({
      'POST /team-manager-requests': () => refuse('MANAGER_TEAM_LIMIT'),
      'PATCH /teams/t1': () => refuse('INTERNAL_ERROR', 500),
    });
    const product = await region('Produto');

    await product.findByRole('option', { name: 'Otávio' });
    await user.selectOptions(product.getByLabelText('Gerente que recebe o pedido'), 'otavio');
    await user.click(product.getByRole('button', { name: 'Enviar pedido' }));
    expect(await product.findByRole('alert')).toHaveTextContent('limite de equipes');
    await user.click(product.getByRole('button', { name: 'Editar nome da equipe' }));
    await user.type(product.getByLabelText('Nome da equipe'), ' Digital');
    await user.click(product.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => {
      expect(product.getByRole('alert')).toHaveTextContent('Não foi possível');
    });
    expect(product.getAllByRole('alert')).toHaveLength(1);
  });

  it('RF67: o erro antigo da transferência some na ação seguinte', async () => {
    const { user } = await list({
      'POST /team-transfers': () => refuse('TRANSFER_ALREADY_PENDING'),
    });
    const transfers = await region('Transferências');

    await transfers.findByRole('option', { name: 'Caio (Produto)' });
    await user.selectOptions(transfers.getByLabelText('Colaborador a transferir'), 'caio');
    await user.selectOptions(transfers.getByLabelText('Equipe de destino'), 't2');
    await user.click(transfers.getByRole('button', { name: 'Pedir transferência' }));
    expect(await transfers.findByRole('alert')).toBeInTheDocument();
    await user.click(
      await transfers.findByRole('button', { name: 'Cancelar transferência de Rui' }),
    );

    await waitFor(() => {
      expect(transfers.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  it('UC28: não renomeia para um nome vazio', async () => {
    const { user, calls } = await open();
    const product = await region('Produto');

    await user.click(product.getByRole('button', { name: 'Editar nome da equipe' }));
    await user.clear(product.getByLabelText('Nome da equipe'));
    await user.click(product.getByRole('button', { name: 'Salvar' }));

    expect(await product.findByText('Informe o nome da equipe.')).toBeInTheDocument();
    expect(writesOf(calls)).toEqual([]);
  });

  it('RNF14: não deixa repetir uma ação enquanto ela é enviada', async () => {
    const { user } = await open();
    const hang = async () => {
      await delay('infinite');
    };
    server.use(
      http.patch('/api/teams/t1', hang),
      http.post('/api/teams/t1/members', hang),
      http.post('/api/team-transfers/tr1/cancel', hang),
    );
    const product = await region('Produto');
    const add = product.getByRole('button', { name: 'Adicionar' });

    await user.click(product.getByRole('button', { name: 'Editar nome da equipe' }));
    await user.type(product.getByLabelText('Nome da equipe'), ' Digital');
    const rename = product.getByRole('button', { name: 'Salvar' });
    await user.click(rename);
    await product.findByRole('option', { name: 'Solta' });
    await user.selectOptions(product.getByLabelText('Adicionar colaborador sem equipe'), 'solta');
    await user.click(add);
    await waitFor(() => {
      expect(rename).toBeDisabled();
    });
    expect(add).toBeDisabled();
    await user.click(screen.getByRole('button', { name: '‹ Voltar às equipes' }));
    const transfers = await region('Transferências');
    const cancel = await transfers.findByRole('button', { name: 'Cancelar transferência de Rui' });
    await user.click(cancel);

    expect(cancel).toBeDisabled();
  });

  it('RF11: quem não gerencia equipe vê a explicação no lugar do pedido', async () => {
    await list({}, { ...reads, '/teams': [] });
    const transfers = await region('Transferências');

    expect(await transfers.findByText(/Crie uma equipe ou integre-se/)).toBeInTheDocument();
    expect(transfers.queryByLabelText('Colaborador a transferir')).not.toBeInTheDocument();
    expect(
      await transfers.findByRole('button', { name: 'Cancelar transferência de Rui' }),
    ).toBeInTheDocument();
  });

  it('mostra o carregamento e depois o erro', async () => {
    await list({}, { ...reads, '/teams': refuse('INTERNAL_ERROR', 500) });

    expect(screen.getAllByText('Carregando…').length).toBeGreaterThan(0);
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível');
  });

  it('UC25: a lista mostra cada equipe como cartão e o clique abre o detalhe', async () => {
    const { user, router } = await list();

    const card = await screen.findByRole('button', { name: /Produto.*1 gerente/ });
    expect(screen.queryByLabelText('O que fazer')).not.toBeInTheDocument();
    await user.click(card);

    expect(await screen.findByRole('region', { name: 'Produto' })).toBeInTheDocument();
    expect(router.state.location.search).toEqual({ equipe: 't1' });
    await user.click(screen.getByRole('button', { name: '‹ Voltar às equipes' }));
    expect(await screen.findByRole('region', { name: 'Minhas equipes' })).toBeInTheDocument();
  });

  it('UC25: o lápis abre o nome para editar e dá para desistir', async () => {
    const { user, calls } = await open();
    const product = await region('Produto');

    expect(product.queryByLabelText('Nome da equipe')).not.toBeInTheDocument();
    await user.click(product.getByRole('button', { name: 'Editar nome da equipe' }));
    const field = product.getByLabelText('Nome da equipe');
    expect(field).toHaveFocus();
    expect(product.getByRole('button', { name: 'Salvar' })).toBeDisabled();
    await user.type(field, ' X');
    await user.keyboard('{Escape}');
    await user.click(product.getByRole('button', { name: 'Editar nome da equipe' }));
    expect(product.getByLabelText('Nome da equipe')).toHaveValue('Produto');
    await user.click(product.getByRole('button', { name: 'Cancelar' }));

    expect(product.getByRole('heading', { name: 'Produto' })).toBeInTheDocument();
    expect(writesOf(calls)).toEqual([]);
  });
});
