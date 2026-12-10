import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { refuse } from '@/test/admin';
import { renderRoute } from '@/test/render';

describe('recuperação de senha', () => {
  it('UC24, RF48: pede o link e mostra a mesma resposta exista ou não a conta', async () => {
    const sent: unknown[] = [];
    server.use(
      http.post('/api/auth/forgot-password', async ({ request }) => {
        sent.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = await renderRoute('/login');
    await user.click(await screen.findByRole('link', { name: 'Esqueci minha senha' }));

    await user.click(await screen.findByRole('button', { name: 'Enviar link' }));
    expect(await screen.findByText('Informe um e-mail válido.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('E-mail'), 'ana@falqon.test');
    await user.click(screen.getByRole('button', { name: 'Enviar link' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Se o e-mail estiver cadastrado');
    expect(sent).toEqual([{ email: 'ana@falqon.test' }]);
  });

  it('RNF33: mostra o painel de segurança ao lado do formulário', async () => {
    await renderRoute('/esqueci-senha');

    expect(await screen.findByRole('region', { name: 'Recuperação de acesso' })).toHaveTextContent(
      'Acesso protegido',
    );
  });

  it('arquitetura 6.1: mostra o limite de pedidos', async () => {
    server.use(http.post('/api/auth/forgot-password', () => refuse('RATE_LIMITED', 429)));
    const { user } = await renderRoute('/esqueci-senha');

    await user.type(await screen.findByLabelText('E-mail'), 'ana@falqon.test');
    await user.click(screen.getByRole('button', { name: 'Enviar link' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Muitas tentativas');
  });

  it('UC24, RF49: grava a senha nova pelo link', async () => {
    const sent: unknown[] = [];
    server.use(
      http.get('/api/auth/reset-password/abc', () => new HttpResponse(null, { status: 204 })),
      http.post('/api/auth/reset-password/abc', async ({ request }) => {
        sent.push(await request.json());
        return sent.length === 1
          ? refuse('PASSWORD_SAME_AS_CURRENT')
          : new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = await renderRoute('/redefinir-senha/abc');

    await user.type(await screen.findByLabelText('Nova senha'), 'senha-nova-1');
    await user.type(screen.getByLabelText('Repita a nova senha'), 'senha-nova-1');
    await user.click(screen.getByRole('button', { name: 'Salvar senha' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('não pode ser igual à atual');

    await user.click(screen.getByRole('button', { name: 'Salvar senha' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Senha alterada');
    expect(sent[1]).toEqual({ newPassword: 'senha-nova-1' });
  });

  it('RF49: link vencido mostra o motivo e não oferece o formulário', async () => {
    server.use(http.get('/api/auth/reset-password/velho', () => refuse('RESET_TOKEN_EXPIRED')));
    await renderRoute('/redefinir-senha/velho');

    expect(await screen.findByRole('alert')).toHaveTextContent('Este link expirou');
    expect(screen.queryByLabelText('Nova senha')).not.toBeInTheDocument();
  });
});
