import { screen, waitFor } from '@testing-library/react';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { admin, fakeApi, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';

const reads = { '/invitation-links/abc': { email: 'nova@falqon.test' } };
const member = { ...admin, name: 'Nova', role: 'collaborator' };

describe('aceite do convite', () => {
  it('UC03: valida os campos, cria a conta e entra', async () => {
    const calls = fakeApi(
      reads,
      { 'POST /invitation-links/abc/accept': () => HttpResponse.json(member) },
      member,
    );
    const { user, router } = await renderRoute('/convite/abc');
    const submit = await screen.findByRole('button', { name: 'Criar conta' });

    await user.click(submit);
    expect(await screen.findByText('Informe seu nome.')).toBeInTheDocument();
    expect(screen.getByText(/no mínimo 8 caracteres/)).toBeInTheDocument();
    await user.type(screen.getByLabelText('Seu nome'), 'Nova');
    await user.type(screen.getByLabelText('Senha'), 'Senha-123');
    await user.type(screen.getByLabelText('Repita a senha'), 'Senha-124');
    await user.click(submit);
    expect(await screen.findByText('As senhas não são iguais.')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Repita a senha'));
    await user.type(screen.getByLabelText('Repita a senha'), 'Senha-123');
    await user.click(submit);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
    expect(writesOf(calls)[0]?.body).toEqual({ name: 'Nova', password: 'Senha-123' });
  });

  it('RF63: link vencido pede um novo convite', async () => {
    fakeApi({ '/invitation-links/abc': refuse('INVITATION_EXPIRED') });
    await renderRoute('/convite/abc');

    expect(await screen.findByRole('alert')).toHaveTextContent('Este convite expirou');
    expect(screen.getByRole('link', { name: 'Ir para o login' })).toBeInTheDocument();
  });

  it('mostra a recusa do aceite', async () => {
    fakeApi(reads, {
      'POST /invitation-links/abc/accept': () => refuse('EMAIL_ALREADY_REGISTERED'),
    });
    const { user } = await renderRoute('/convite/abc');
    await user.type(await screen.findByLabelText('Seu nome'), 'Nova');
    await user.type(screen.getByLabelText('Senha'), 'Senha-123');
    await user.type(screen.getByLabelText('Repita a senha'), 'Senha-123');
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('já está cadastrado');
  });
});
