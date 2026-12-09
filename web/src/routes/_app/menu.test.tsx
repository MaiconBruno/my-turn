import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { admin, fakeApi, manager } from '@/test/admin';
import { renderRoute } from '@/test/render';

const menu = async () =>
  within(await screen.findByRole('navigation', { name: 'Principal' }))
    .queryAllByRole('link')
    .map((link) => link.textContent);

describe('menu e guardas por perfil', () => {
  it('RNF02: o gerente tem usuários, equipes e pendências', async () => {
    fakeApi({}, {}, manager);
    await renderRoute('/');

    expect(await menu()).toEqual([
      'Recursos',
      'Reservas',
      'Usuários',
      'Equipes',
      'Pendências',
      'Perfil',
    ]);
  });

  it('RNF02: o colaborador não tem telas de gestão e volta ao início', async () => {
    fakeApi({}, {}, { ...admin, role: 'collaborator' });
    await renderRoute('/equipes');

    expect(await screen.findByText('Olá, Ada')).toBeInTheDocument();
    expect(await menu()).toEqual(['Recursos', 'Reservas', 'Perfil']);
  });

  it('RNF02: o gerente não abre as telas só do administrador', async () => {
    fakeApi({}, {}, manager);
    await renderRoute('/auditoria');

    expect(await screen.findByText('Olá, Marina')).toBeInTheDocument();
  });
});
