import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { admin, fakeApi, manager } from '@/test/admin';
import { renderRoute } from '@/test/render';

describe('R.6: telas em bento (RNF33)', () => {
  it('RNF33: a Home tem os cartões Reservar e Próximas reservas', async () => {
    fakeApi({}, {}, manager);
    await renderRoute('/');

    expect(await screen.findByRole('region', { name: 'Reservar' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Próximas reservas' })).toBeInTheDocument();
  });

  it('RNF33: o colaborador vê o catálogo de recursos em cartão', async () => {
    fakeApi({}, {}, { ...admin, role: 'collaborator' });
    await renderRoute('/recursos');
    expect(await screen.findByRole('region', { name: 'Catálogo' })).toBeInTheDocument();
  });

  it('RNF33: o administrador vê os recursos cadastrados em cartão', async () => {
    fakeApi({}, {}, admin);
    await renderRoute('/recursos');
    expect(await screen.findByRole('region', { name: 'Recursos cadastrados' })).toBeInTheDocument();
  });

  it('RNF33: as reservas têm cartões de filtros e de lista', async () => {
    fakeApi({}, {}, manager);
    await renderRoute('/reservas');
    expect(await screen.findByRole('region', { name: 'Filtros' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Minhas reservas' })).toBeInTheDocument();
  });

  it('RNF33: a nova reserva separa o recurso e os dados em cartões', async () => {
    fakeApi({}, {}, manager);
    await renderRoute('/reservas/nova');
    expect(await screen.findByRole('region', { name: 'Escolher recurso' })).toBeInTheDocument();
    // Os dados da reserva só aparecem depois de escolher o recurso.
    expect(screen.queryByRole('region', { name: 'Dados da reserva' })).not.toBeInTheDocument();
  });
});
