import { screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { admin, fakeApi, impact, manager, refuse, writesOf } from '@/test/admin';
import { server } from '@/test/msw/server';
import { renderRoute } from '@/test/render';

const user = (id: string, name: string, extra: object = {}) => ({
  id,
  name,
  email: `${id}@falqon.test`,
  role: 'collaborator',
  isBlocked: false,
  isAnonymized: false,
  team: null,
  managedTeams: [],
  ...extra,
});
const users = [
  user('admin', 'Ada', { role: 'admin' }),
  user('caio', 'Caio', { team: { id: 't1', name: 'Produto' } }),
  user('lia', 'Lia', { isBlocked: true }),
  user('gui', 'Gui', { role: 'manager', managedTeams: [{ id: 't1', name: 'Produto' }] }),
  user('x', 'Usuário removido', { isAnonymized: true, isBlocked: true }),
];
const teams = [{ id: 't1', name: 'Produto', managers: [], members: [] }];
const invitations = [
  {
    id: 'i1',
    email: 'nova@falqon.test',
    role: 'collaborator',
    teamName: 'Produto',
    expiresAt: '2027-01-04T12:00:00Z',
    isExpired: false,
  },
  {
    id: 'i2',
    email: 'velha@falqon.test',
    role: 'manager',
    teamName: null,
    expiresAt: '2026-01-04T12:00:00Z',
    isExpired: true,
  },
];
const reads = {
  '/users': users,
  '/teams': teams,
  '/invitations': invitations,
  '/users/caio/block-preview': impact,
  '/users/caio/anonymize-preview': [],
};
const rowOf = async (name: string) => {
  const list = await screen.findByRole('list', { name: 'Usuários' });
  return within(within(list).getByText(name).closest('li') as HTMLElement);
};

describe('tela de usuários', () => {
  it('UC27, RF07: lista com equipe e situação, sem ações na conta do administrador', async () => {
    fakeApi(reads);
    await renderRoute('/usuarios');

    expect((await rowOf('Caio')).getByText('Produto')).toBeInTheDocument();
    expect((await rowOf('Gui')).getByText('gerencia Produto')).toBeInTheDocument();
    expect((await rowOf('Lia')).getByText(/bloqueado/)).toBeInTheDocument();
    expect((await rowOf('Ada')).queryByRole('button')).not.toBeInTheDocument();
    expect((await rowOf('Usuário removido')).queryByRole('button')).not.toBeInTheDocument();
    const level = within(screen.getByLabelText('Nível de acesso de Caio'));
    expect(level.queryByRole('option', { name: 'Administrador' })).not.toBeInTheDocument();
    expect(screen.getByText(/velha@falqon.test.*vencido/)).toBeInTheDocument();
  });

  it('RF50: o filtro por equipe fica na URL e vai para a API', async () => {
    const calls = fakeApi(reads);
    const { user: person, router } = await renderRoute('/usuarios');
    const filter = await screen.findByLabelText('Filtrar por equipe');
    await waitFor(() => {
      expect(within(filter).getByRole('option', { name: 'Produto' })).toBeInTheDocument();
    });

    await person.selectOptions(filter, 't1');
    await waitFor(() => {
      expect(calls.map((c) => c.path)).toContain('/users?teamId=t1&page=1');
    });
    expect(router.state.location.search).toEqual({ equipe: 't1' });
    await person.selectOptions(filter, '');
    await waitFor(() => {
      expect(router.state.location.search).toEqual({});
    });
  });

  it('UC04, UC05: muda o nível e desbloqueia', async () => {
    const calls = fakeApi(reads);
    const { user: person } = await renderRoute('/usuarios');

    await person.selectOptions(await screen.findByLabelText('Nível de acesso de Caio'), 'manager');
    await person.click((await rowOf('Lia')).getByRole('button', { name: 'Desbloquear' }));

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'PATCH', path: '/users/caio/role', body: { role: 'manager' } },
        { method: 'POST', path: '/users/lia/unblock', body: null },
      ]);
    });
  });

  it('RF79: mostra a recusa da API ao mudar o nível', async () => {
    fakeApi(reads, { 'PATCH /users/gui/role': () => refuse('LAST_TEAM_MANAGER') });
    const { user: person } = await renderRoute('/usuarios');

    await person.selectOptions(
      await screen.findByLabelText('Nível de acesso de Gui'),
      'collaborator',
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('ficaria sem gerente');
  });

  it('RF08, RNF28: bloquear mostra as reservas afetadas antes de executar', async () => {
    const calls = fakeApi(reads);
    const { user: person } = await renderRoute('/usuarios');
    await person.click((await rowOf('Caio')).getByRole('button', { name: 'Bloquear' }));

    const dialog = within(await screen.findByRole('alertdialog', { name: 'Bloquear Caio?' }));
    const list = within(await dialog.findByRole('list', { name: 'Reservas afetadas' }));
    expect(list.getByText(/Sala Aurora.*será cancelada/)).toBeInTheDocument();
    expect(list.getByText(/Sala Foco.*sai só a participação/)).toBeInTheDocument();
    expect(writesOf(calls)).toEqual([]);
    await person.click(dialog.getByRole('button', { name: 'Confirmar' }));

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(writesOf(calls)).toEqual([{ method: 'POST', path: '/users/caio/block', body: null }]);
  });

  it('RF81: anonimizar avisa que não tem volta e permite desistir', async () => {
    const calls = fakeApi(reads);
    const { user: person } = await renderRoute('/usuarios');
    await person.click((await rowOf('Caio')).getByRole('button', { name: 'Excluir' }));

    expect(await screen.findByText('Nenhuma reserva futura é afetada.')).toBeInTheDocument();
    expect(screen.getByText(/Não dá para desfazer/)).toHaveTextContent(
      'convites que a pessoa enviou',
    );
    await person.click(screen.getByRole('button', { name: 'Voltar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(writesOf(calls)).toEqual([]);
  });

  it('UC02: convida e informa quando o e-mail não saiu', async () => {
    let emailSent = true;
    const calls = fakeApi(reads, {
      'POST /invitations': () => HttpResponse.json({ id: 'i3', emailSent }, { status: 201 }),
    });
    const { user: person } = await renderRoute('/usuarios');
    const send = await screen.findByRole('button', { name: 'Enviar convite' });

    await person.click(send);
    expect(await screen.findByText('Informe um e-mail válido.')).toBeInTheDocument();
    await person.type(screen.getByLabelText('E-mail do convidado'), 'novo@falqon.test');
    await person.click(send);
    expect(await screen.findByRole('status')).toHaveTextContent('Convite enviado.');
    expect(writesOf(calls)[0]?.body).toEqual({ email: 'novo@falqon.test', role: 'collaborator' });

    emailSent = false;
    await person.type(screen.getByLabelText('E-mail do convidado'), 'outro@falqon.test');
    await person.click(send);
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('o e-mail não saiu');
    });
  });

  it('UC31, RF64: reenvia e cancela convite', async () => {
    const calls = fakeApi(reads, {
      'POST /invitations/i1/resend': () => HttpResponse.json({ id: 'i3', emailSent: true }),
    });
    const { user: person } = await renderRoute('/usuarios');
    const list = within(await screen.findByRole('list', { name: 'Convites pendentes' }));

    await person.click(list.getAllByRole('button', { name: 'Reenviar' })[0] as HTMLElement);
    await person.click(list.getAllByRole('button', { name: 'Cancelar convite' })[1] as HTMLElement);

    await waitFor(() => {
      expect(writesOf(calls).map((c) => c.path)).toEqual([
        '/invitations/i1/resend',
        '/invitations/i2/cancel',
      ]);
    });
  });

  it('UC31, RF64: não repete o reenvio nem o cancelamento em andamento', async () => {
    fakeApi(reads);
    const hang = async () => {
      await delay('infinite');
    };
    const { user: person } = await renderRoute('/usuarios');
    server.use(
      http.post('/api/invitations/i1/resend', hang),
      http.post('/api/invitations/i2/cancel', hang),
    );
    const list = within(await screen.findByRole('list', { name: 'Convites pendentes' }));
    const resend = list.getAllByRole('button', { name: 'Reenviar' })[0] as HTMLElement;
    const cancel = list.getAllByRole('button', { name: 'Cancelar convite' })[1] as HTMLElement;

    await person.click(resend);
    await person.click(cancel);

    await waitFor(() => {
      expect(resend).toBeDisabled();
    });
    expect(cancel).toBeDisabled();
  });

  it('mostra o erro de carregamento e a lista vazia', async () => {
    fakeApi({ '/users': refuse('INTERNAL_ERROR', 500), '/teams': [], '/invitations': [] });
    await renderRoute('/usuarios');

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível');
    expect(await screen.findByText('Nenhum convite pendente.')).toBeInTheDocument();
  });

  it('RNF02: o colaborador não vê o menu nem entra na tela', async () => {
    fakeApi({}, {}, { ...admin, role: 'collaborator' });
    const { router } = await renderRoute('/usuarios');

    expect(await screen.findByRole('heading', { name: 'Olá, Ada' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
    expect(screen.queryByRole('link', { name: 'Usuários' })).not.toBeInTheDocument();
  });
});

describe('tela de usuários do gerente', () => {
  it('UC27, RF51: consulta sem mudar nível, bloquear nem anonimizar', async () => {
    fakeApi(reads, {}, manager);
    await renderRoute('/usuarios');

    expect(await screen.findByText('Caio')).toBeInTheDocument();
    expect(screen.queryByLabelText('Nível de acesso de Caio')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bloquear' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Excluir' })).not.toBeInTheDocument();
  });

  it('UC02, RF04: convida colaborador, sempre para uma equipe', async () => {
    const calls = fakeApi(reads, {}, manager);
    const { user: person } = await renderRoute('/usuarios');
    const submit = await screen.findByRole('button', { name: 'Enviar convite' });
    const team = screen.getByLabelText('Equipe do convidado');

    expect(screen.queryByLabelText('Nível')).not.toBeInTheDocument();
    await person.type(screen.getByLabelText('E-mail do convidado'), 'novo@falqon.test');
    await person.click(submit);
    expect(await screen.findByText('Escolha a equipe.')).toBeInTheDocument();
    await within(team).findByRole('option', { name: 'Produto' });
    await person.selectOptions(team, 't1');
    await person.click(submit);

    await waitFor(() => {
      expect(writesOf(calls)[0]?.body).toEqual({
        email: 'novo@falqon.test',
        role: 'collaborator',
        teamId: 't1',
      });
    });
  });
});

describe('busca por nome', () => {
  it('RF50: busca na API depois da digitação e guarda na URL', async () => {
    const calls = fakeApi(reads);
    const { user: person, router } = await renderRoute('/usuarios?pagina=2');

    const field = await screen.findByLabelText('Buscar por nome');
    await person.type(field, 'Ca');

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ busca: 'Ca' });
    });
    await waitFor(() => {
      expect(calls.map((call) => call.path)).toContain('/users?page=1&name=Ca');
    });
    await person.clear(field);
    await waitFor(() => {
      expect(router.state.location.search).toEqual({});
    });
  });

  it('RF50: o que se digita enquanto a URL atualiza não é apagado, nem enche o histórico', async () => {
    fakeApi(reads);
    const { user: person, router } = await renderRoute('/usuarios');
    const before = router.history.length;
    const field = await screen.findByLabelText('Buscar por nome');

    await person.type(field, 'Ca');
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ busca: 'Ca' });
    });
    await person.type(field, 'io');
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ busca: 'Caio' });
    });

    expect(field).toHaveValue('Caio');
    expect(router.history.length).toBe(before);
  });

  it('RF50: o campo vem preenchido pela URL e acompanha o voltar do navegador', async () => {
    fakeApi(reads);
    const { router } = await renderRoute('/usuarios?busca=Lia');

    const field = await screen.findByLabelText('Buscar por nome');
    expect(field).toHaveValue('Lia');
    await router.navigate({ to: '/usuarios', search: {} });
    await waitFor(() => {
      expect(field).toHaveValue('');
    });
  });
});
