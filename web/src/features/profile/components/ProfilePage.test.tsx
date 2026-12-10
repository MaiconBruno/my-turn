import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { admin, fakeApi, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';

const me = { ...admin, role: 'collaborator' };
const profile = { ...me, teamName: null };

describe('tela de perfil', () => {
  it('UC33, RF66: mostra os dados e salva o nome', async () => {
    const calls = fakeApi({ '/profile': profile }, {}, me);
    const { user } = await renderRoute('/perfil');
    const name = await screen.findByLabelText('Seu nome');

    expect(screen.getByText('Sem equipe')).toBeInTheDocument();
    expect(screen.getByText('ada@falqon.test')).toBeInTheDocument();
    const account = screen.getByRole('region', { name: 'Conta' });
    expect(within(account).getByText(profile.name)).toBeInTheDocument();
    expect(within(account).getByText('Colaborador')).toBeInTheDocument();
    expect(within(account).getByText('E-mail')).toBeInTheDocument();
    expect(within(account).getByText('Equipe')).toBeInTheDocument();

    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Salvar nome' }));
    expect(await screen.findByText('Informe seu nome.')).toBeInTheDocument();

    await user.type(name, 'Ada Lovelace');
    await user.click(screen.getByRole('button', { name: 'Salvar nome' }));

    expect(await screen.findByText('Nome salvo.')).toBeInTheDocument();
    expect(writesOf(calls)).toEqual([
      { method: 'PATCH', path: '/profile', body: { name: 'Ada Lovelace' } },
    ]);
  });

  it('UC33: troca a senha informando a atual e limpa o formulário', async () => {
    const calls = fakeApi({ '/profile': { ...profile, teamName: 'Dados' } }, {}, me);
    const { user } = await renderRoute('/perfil');

    await user.click(await screen.findByRole('button', { name: 'Alterar senha' }));
    expect(await screen.findByText('Informe a senha atual.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Senha atual'), 'antiga-123');
    await user.type(screen.getByLabelText('Nova senha'), 'nova-senha-1');
    await user.type(screen.getByLabelText('Repita a nova senha'), 'nova-senha-1');
    await user.click(screen.getByRole('button', { name: 'Alterar senha' }));

    expect(await screen.findByText('Senha alterada.')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText('Senha atual')).toHaveValue('');
    });
    expect(writesOf(calls)[0]?.body).toEqual({
      currentPassword: 'antiga-123',
      newPassword: 'nova-senha-1',
    });
  });

  it('UC33: mostra a senha atual incorreta', async () => {
    fakeApi(
      { '/profile': profile },
      { 'POST /profile/password': () => refuse('CURRENT_PASSWORD_INVALID') },
      me,
    );
    const { user } = await renderRoute('/perfil');

    await user.type(await screen.findByLabelText('Senha atual'), 'errada-123');
    await user.type(screen.getByLabelText('Nova senha'), 'nova-senha-1');
    await user.type(screen.getByLabelText('Repita a nova senha'), 'nova-senha-1');
    await user.click(screen.getByRole('button', { name: 'Alterar senha' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('A senha atual está incorreta.');
  });

  it('UC33: mostra o erro ao carregar', async () => {
    fakeApi({ '/profile': refuse('INTERNAL_ERROR', 500) }, {}, me);
    await renderRoute('/perfil');

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível');
  });
});
