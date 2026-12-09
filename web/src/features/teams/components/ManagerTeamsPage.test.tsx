import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, manager, refuse, writesOf } from '@/test/admin';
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
const open = (writes = {}, data: object = reads) => {
  const calls = fakeApi(data as typeof reads, writes, manager);
  return renderRoute('/equipes').then((rendered) => ({ ...rendered, calls }));
};

describe('tela de equipes do gerente', () => {
  it('UC25, RF54: cria equipe só com o nome', async () => {
    const { user, calls } = await open();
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

    expect(product.getByText('ca***@falqon.test')).toBeInTheDocument();
    expect(product.queryByRole('button', { name: /Remover/ })).not.toBeInTheDocument();
    expect(product.queryByRole('option', { name: 'Presa' })).not.toBeInTheDocument();
    await user.type(product.getByLabelText('Nome de Produto'), ' Digital');
    await user.click(product.getByRole('button', { name: 'Renomear' }));
    await user.selectOptions(
      product.getByLabelText('Adicionar colaborador sem equipe a Produto'),
      'solta',
    );

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'PATCH', path: '/teams/t1', body: { name: 'Produto Digital' } },
        { method: 'POST', path: '/teams/t1/members', body: { userId: 'solta' } },
      ]);
    });
  });

  it('UC26, RF56: pede para integrar ou passar a equipe', async () => {
    const { user, calls } = await open();
    const product = await region('Produto');
    const send = product.getByRole('button', { name: 'Enviar pedido' });
    const to = product.getByLabelText('Gerente que recebe o pedido de Produto');

    expect(send).toBeDisabled();
    await user.selectOptions(product.getByLabelText('O que fazer com Produto'), 'handover');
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
    const requests = await region('Pedidos de passagem e integração enviados');
    expect(requests.getByText(/integrar Otávio/)).toBeInTheDocument();
    expect(requests.getByText(/passar a equipe para Rafa/)).toBeInTheDocument();
  });

  it('UC07, RF11: o destino de quem é de fora é uma equipe do gerente', async () => {
    const { user, calls } = await open();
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
    const { user, calls } = await open({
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
    await open(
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
});
