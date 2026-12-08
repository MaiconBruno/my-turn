import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { fetchSession } from '@/features/auth/api';
import { authKeys } from '@/features/auth/queries';
import { server } from '@/test/msw/server';
import { renderRoute } from '@/test/render';

const admin = {
  id: 'u1',
  name: 'Ana',
  email: 'ana@falqon.test',
  role: 'admin',
  isBlocked: false,
  mustChangePassword: false,
};
const refuse = (code: string, status: number) =>
  HttpResponse.json({ code, message: '' }, { status });
const signedIn = (user: object = admin) => {
  server.use(http.get('/api/auth/me', () => HttpResponse.json(user)));
};

async function fillLogin() {
  const view = await renderRoute('/login');
  await view.user.type(await screen.findByLabelText('E-mail'), 'ana@falqon.test');
  await view.user.type(screen.getByLabelText('Senha'), 'Provisoria1');
  await view.user.click(screen.getByRole('button', { name: 'Entrar' }));
  return view;
}

async function fillNewPassword(password: string, confirmation = password) {
  signedIn({ ...admin, mustChangePassword: true });
  const view = await renderRoute('/trocar-senha');
  await view.user.type(await screen.findByLabelText('Nova senha'), password);
  await view.user.type(screen.getByLabelText('Repita a nova senha'), confirmation);
  await view.user.click(screen.getByRole('button', { name: 'Salvar senha' }));
  return view;
}

describe('acesso', () => {
  it('UC01: sem sessão, a área logada leva ao login', async () => {
    const { router } = await renderRoute('/');

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
  });

  it('UC01: entra e vê o próprio nome e nível', async () => {
    server.use(
      http.post('/api/auth/login', () => {
        signedIn();
        return HttpResponse.json(admin);
      }),
    );

    await fillLogin();

    expect(await screen.findByRole('heading', { name: 'Olá, Ana' })).toBeInTheDocument();
    expect(screen.getByText('Administrador')).toBeInTheDocument();
  });

  it.each([
    ['INVALID_CREDENTIALS', 401, /e-mail ou senha incorretos/i],
    ['RATE_LIMITED', 429, /muitas tentativas/i],
  ])('RF01: mostra o erro %s da API', async (code, status, message) => {
    server.use(http.post('/api/auth/login', () => refuse(code, status)));

    const { router } = await fillLogin();

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(router.state.location.pathname).toBe('/login');
  });

  it('UC01: valida os campos antes de chamar a API', async () => {
    const { user } = await renderRoute('/login');

    await user.click(await screen.findByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Informe um e-mail válido.')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Informe a senha.');
  });

  it('UC01: quem já tem sessão não fica no login', async () => {
    signedIn();

    const { router } = await renderRoute('/login');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
  });

  it('RF47: com troca obrigatória, só abre a troca de senha', async () => {
    signedIn({ ...admin, mustChangePassword: true });

    const { router } = await renderRoute('/');

    expect(await screen.findByLabelText('Nova senha')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/trocar-senha');
  });

  it('RF47: sem troca pendente, a tela de troca volta ao início', async () => {
    signedIn();

    const { router } = await renderRoute('/trocar-senha');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
  });

  it('RF47: salva a nova senha e libera o sistema', async () => {
    server.use(
      http.post('/api/auth/change-required-password', () => {
        signedIn();
        return HttpResponse.json(admin);
      }),
    );

    await fillNewPassword('NovaSenha1');

    expect(await screen.findByRole('heading', { name: 'Olá, Ana' })).toBeInTheDocument();
  });

  it('RF78: mostra a recusa da API', async () => {
    server.use(
      http.post('/api/auth/change-required-password', () =>
        refuse('PASSWORD_SAME_AS_CURRENT', 422),
      ),
    );

    await fillNewPassword('Provisoria1');

    expect(await screen.findByRole('alert')).toHaveTextContent(/não pode ser igual à atual/i);
  });

  it('RF78: recusa confirmação diferente', async () => {
    await fillNewPassword('NovaSenha1', 'NovaSenha2');

    expect(await screen.findByText('As senhas não são iguais.')).toBeInTheDocument();
  });

  it.each(['/', '/trocar-senha'])('UC01: sair de %s volta ao login', async (path) => {
    signedIn({ ...admin, mustChangePassword: path !== '/' });
    server.use(
      http.post('/api/auth/logout', () => {
        server.use(http.get('/api/auth/me', () => refuse('NOT_AUTHENTICATED', 401)));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user, router } = await renderRoute(path);

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
  });

  it('RF80: usuário bloqueado vê o aviso', async () => {
    signedIn({ ...admin, role: 'collaborator', isBlocked: true });

    await renderRoute('/');

    expect(await screen.findByRole('status')).toHaveTextContent(/bloqueada/i);
  });

  it('RF47: o login com senha provisória leva direto à troca', async () => {
    const provisional = { ...admin, mustChangePassword: true };
    server.use(
      http.post('/api/auth/login', () => {
        signedIn(provisional);
        return HttpResponse.json(provisional);
      }),
    );

    await fillLogin();

    expect(await screen.findByLabelText('Nova senha')).toBeInTheDocument();
  });

  it('ADR 0006: sessão que expira com a tela aberta leva ao login', async () => {
    signedIn();
    const { router, queryClient } = await renderRoute('/');
    await screen.findByRole('heading', { name: 'Olá, Ana' });
    server.use(http.get('/api/auth/me', () => refuse('NOT_AUTHENTICATED', 401)));

    await queryClient.refetchQueries({ queryKey: authKeys.session });

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
    expect(screen.queryByRole('heading', { name: /Olá/ })).not.toBeInTheDocument();
  });

  it('ADR 0006: 401 em qualquer chamada limpa a sessão e leva ao login', async () => {
    server.use(
      http.post('/api/auth/change-required-password', () => {
        server.use(http.get('/api/auth/me', () => refuse('SESSION_REVOKED', 401)));
        return refuse('SESSION_REVOKED', 401);
      }),
    );

    const { router, queryClient } = await fillNewPassword('NovaSenha1');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(queryClient.getQueryData(authKeys.session)).toBeNull();
  });

  it.each(['/login', '/'])(
    'arquitetura 6.1: 429 na consulta da sessão em %s mantém a tela de login, com a mensagem',
    async (path) => {
      server.use(http.get('/api/auth/me', () => refuse('RATE_LIMITED', 429)));

      const { router } = await renderRoute(path);

      expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Muitas tentativas. Tente novamente em alguns minutos.',
      );
      expect(router.state.location.pathname).toBe('/login');
    },
  );

  it('arquitetura 6.1: com a consulta limitada, ainda dá para entrar', async () => {
    server.use(
      http.get('/api/auth/me', () => refuse('RATE_LIMITED', 429)),
      http.post('/api/auth/login', () => HttpResponse.json(admin)),
    );

    await fillLogin();

    expect(await screen.findByRole('heading', { name: 'Olá, Ana' })).toBeInTheDocument();
  });

  it('arquitetura 6.1: 429 não derruba quem já está com a sessão aberta', async () => {
    signedIn({ ...admin, mustChangePassword: true });
    const { router, queryClient } = await renderRoute('/trocar-senha');
    await screen.findByLabelText('Nova senha');
    server.use(http.get('/api/auth/me', () => refuse('RATE_LIMITED', 429)));
    await queryClient.invalidateQueries({ queryKey: authKeys.session });

    await router.navigate({ to: '/' });

    expect(router.state.location.pathname).toBe('/trocar-senha');
    expect(screen.getByLabelText('Nova senha')).toBeInTheDocument();
  });

  it('RNF16: falha do servidor ao ler a sessão não é tratada como "sem sessão"', async () => {
    server.use(http.get('/api/auth/me', () => refuse('INTERNAL_ERROR', 500)));

    await expect(fetchSession()).rejects.toMatchObject({ response: { status: 500 } });
  });
});
