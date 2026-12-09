import { screen, waitFor, within } from '@testing-library/react';
import { delay, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { fakeApi, refuse, writesOf } from '@/test/admin';
import { server } from '@/test/msw/server';
import { renderRoute } from '@/test/render';

const user = (id: string, name: string, role: string, team: object | null = null) => ({
  id,
  name,
  email: `${id}@falqon.test`,
  role,
  isBlocked: false,
  isAnonymized: false,
  team,
  managedTeams: [],
});
const users = [
  user('gui', 'Gui', 'manager'),
  user('bia', 'Bia', 'manager'),
  user('caio', 'Caio', 'collaborator', { id: 't1', name: 'Produto' }),
  user('lia', 'Lia', 'collaborator', { id: 't2', name: 'Operações' }),
];
const teams = [
  {
    id: 't1',
    name: 'Produto',
    managers: [{ id: 'gui', name: 'Gui' }],
    members: [{ id: 'caio', name: 'Caio' }],
  },
  { id: 't2', name: 'Operações', managers: [], members: [] },
];
const reads = { '/users': users, '/teams': teams };
const card = async (name: string) => within(await screen.findByRole('region', { name }));

describe('tela de equipes', () => {
  it('UC25: cria equipe exigindo nome e gerente', async () => {
    const calls = fakeApi(reads);
    const { user: person } = await renderRoute('/equipes');
    const submit = await screen.findByRole('button', { name: 'Criar equipe' });

    await person.click(submit);
    expect(await screen.findByText('Informe o nome da equipe.')).toBeInTheDocument();
    expect(screen.getByText('Escolha o gerente.')).toBeInTheDocument();
    await card('Produto');
    await person.type(screen.getByLabelText('Nome da equipe'), 'Dados');
    await person.selectOptions(screen.getByLabelText('Gerente'), 'bia');
    await person.click(submit);

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'POST', path: '/teams', body: { name: 'Dados', managerIds: ['bia'] } },
      ]);
    });
  });

  it('UC25, UC28, UC06: renomeia, muda gerentes e membros', async () => {
    const calls = fakeApi(reads);
    const { user: person } = await renderRoute('/equipes');
    const product = await card('Produto');

    const name = product.getByLabelText('Nome de Produto');
    await person.type(name, ' Digital');
    await person.click(product.getByRole('button', { name: 'Renomear' }));
    await person.selectOptions(product.getByLabelText('Adicionar gerente a Produto'), 'bia');
    const removeGui = product.getByRole('button', { name: 'Remover gerente Gui' });
    await waitFor(() => {
      expect(removeGui).toBeEnabled();
    });
    await person.click(removeGui);
    const addMember = product.getByLabelText('Adicionar ou mover colaborador para Produto');
    await waitFor(() => {
      expect(addMember).toBeEnabled();
    });
    await person.selectOptions(addMember, 'lia');
    const removeCaio = product.getByRole('button', { name: 'Remover Caio' });
    await waitFor(() => {
      expect(removeCaio).toBeEnabled();
    });
    await person.click(removeCaio);

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'PATCH', path: '/teams/t1', body: { name: 'Produto Digital' } },
        { method: 'PUT', path: '/teams/t1/managers', body: { managerIds: ['gui', 'bia'] } },
        { method: 'PUT', path: '/teams/t1/managers', body: { managerIds: [] } },
        { method: 'POST', path: '/teams/t1/members', body: { userId: 'lia' } },
        { method: 'POST', path: '/teams/t1/members/caio/remove', body: null },
      ]);
    });
    expect((await card('Operações')).getByText('Nenhum colaborador.')).toBeInTheDocument();
  });

  it('RF79: mostra a recusa de deixar a equipe sem gerente', async () => {
    fakeApi(reads, { 'PUT /teams/t1/managers': () => refuse('LAST_TEAM_MANAGER') });
    const { user: person } = await renderRoute('/equipes');

    await person.click(
      (await card('Produto')).getByRole('button', { name: 'Remover gerente Gui' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('ficaria sem gerente');
  });

  it('mostra a lista vazia', async () => {
    fakeApi({ '/users': [], '/teams': [] });
    await renderRoute('/equipes');

    expect(await screen.findByText(/Nenhuma equipe/)).toBeInTheDocument();
  });

  it('RF53: não envia outra mudança de gerentes antes de a anterior terminar', async () => {
    fakeApi(reads);
    server.use(
      http.put('/api/teams/t1/managers', async () => {
        await delay('infinite');
        return new Response(null);
      }),
    );
    const { user: person } = await renderRoute('/equipes');
    const product = await card('Produto');

    await person.click(product.getByRole('button', { name: 'Remover gerente Gui' }));

    expect(product.getByRole('button', { name: 'Remover gerente Gui' })).toBeDisabled();
    expect(product.getByLabelText('Adicionar gerente a Produto')).toBeDisabled();
  });
});
