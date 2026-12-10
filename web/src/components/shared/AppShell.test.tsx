import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { manager } from '@/test/admin';
import { fakeApi } from '@/test/admin';
import { renderRoute } from '@/test/render';

describe('moldura da área logada (AppShell)', () => {
  it('RNF14: no celular, o menu abre numa folha com a mesma navegação e fecha ao escolher um destino', async () => {
    fakeApi({}, {}, manager);
    const { user, router } = await renderRoute('/perfil');

    await screen.findByRole('button', { name: 'Abrir menu' });
    await user.click(screen.getByRole('button', { name: 'Abrir menu' }));

    const dialog = await screen.findByRole('dialog');
    const links = within(
      within(dialog).getByRole('navigation', { name: 'Principal' }),
    ).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'Recursos',
      'Reservas',
      'Usuários',
      'Equipes',
      'Pendências',
      'Perfil',
    ]);

    await user.click(within(dialog).getByRole('link', { name: 'Recursos' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(router.state.location.pathname).toBe('/recursos');
  });

  it('RNF14: a navegação aparece uma única vez e o botão Sair também, com o menu fechado', async () => {
    fakeApi({}, {}, manager);
    await renderRoute('/perfil');

    await screen.findByRole('button', { name: 'Abrir menu' });
    expect(screen.getAllByRole('navigation', { name: 'Principal' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Sair' })).toHaveLength(1);
  });

  it('RNF14: o menu saúda quem está logado, com a marca ao lado do nome', async () => {
    fakeApi({}, {}, manager);
    await renderRoute('/perfil');

    expect(await screen.findByText('Olá, Marina')).toBeInTheDocument();
    const brand = screen.getByRole('link', { name: 'Falqon My Turn' });
    expect(brand.querySelector('img')).toHaveAttribute('src', '/favicon.svg');
  });

  it('RNF14: tocar no nome Falqon My Turn dentro da folha fecha o menu', async () => {
    fakeApi({}, {}, manager);
    const { user } = await renderRoute('/perfil');

    await user.click(await screen.findByRole('button', { name: 'Abrir menu' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('link', { name: 'Falqon My Turn' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('RNF14: o botão Fechar menu e a tecla Escape fecham a folha', async () => {
    fakeApi({}, {}, manager);
    const { user } = await renderRoute('/perfil');

    await user.click(await screen.findByRole('button', { name: 'Abrir menu' }));
    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Fechar menu' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Abrir menu' }));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('RNF14: no celular, Sair fica disponível dentro da folha', async () => {
    const calls = fakeApi({}, {}, manager);
    const { user } = await renderRoute('/perfil');

    await user.click(await screen.findByRole('button', { name: 'Abrir menu' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Sair' }));

    await waitFor(() => {
      expect(calls.map((call) => `${call.method} ${call.path}`)).toContain('POST /auth/logout');
    });
  });
});
