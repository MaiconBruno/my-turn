import { screen, within } from '@testing-library/react';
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
    expect(await screen.findByRole('region', { name: 'Escolher categoria' })).toBeInTheDocument();
    // Os dados da reserva só aparecem depois de escolher o recurso.
    expect(screen.queryByRole('region', { name: 'Dados da reserva' })).not.toBeInTheDocument();
  });

  it('RNF33: as pendências têm o cartão de filtros e um por tipo', async () => {
    fakeApi(
      { '/pending': { reservations: [], transfers: [], managerRequests: [] }, '/teams': [] },
      {},
      manager,
    );
    await renderRoute('/pendencias');
    expect(await screen.findByRole('region', { name: 'Filtros' })).toBeInTheDocument();
    expect(screen.getByLabelText('Filtrar por tipo')).toBeInTheDocument();
  });

  it('RNF33: os usuários ficam num cartão com filtro e lista', async () => {
    fakeApi({ '/users': [], '/teams': [] }, {}, admin);
    await renderRoute('/usuarios');
    const card = await screen.findByRole('region', { name: 'Lista de usuários' });
    expect(within(card).getByLabelText('Filtrar por equipe')).toBeInTheDocument();
  });

  it('RNF33: sem equipes, a tela de equipes mostra o cartão Equipes com o aviso', async () => {
    fakeApi({ '/teams': [], '/users': [] }, {}, admin);
    await renderRoute('/equipes');
    const card = await screen.findByRole('region', { name: 'Equipes' });
    expect(
      await within(card).findByText('Nenhuma equipe. Crie a primeira acima.'),
    ).toBeInTheDocument();
  });

  it('RNF33: o gerente sem equipes vê o aviso dentro do cartão Equipes', async () => {
    fakeApi(
      {
        '/teams': [],
        '/users': [],
        '/teams/directory': [],
        '/team-transfers': [],
        '/team-transfers/candidates': [],
        '/team-manager-requests': [],
        '/team-manager-requests/candidates': [],
      },
      {},
      manager,
    );
    await renderRoute('/equipes');
    const card = await screen.findByRole('region', { name: 'Minhas equipes' });
    expect(
      await within(card).findByText('Você ainda não gerencia nenhuma equipe.'),
    ).toBeInTheDocument();
  });

  it('RNF33: a auditoria separa os filtros e os registros em cartões', async () => {
    fakeApi({ '/audit': { items: [], total: 0, page: 1, pageSize: 50 } }, {}, admin);
    await renderRoute('/auditoria');
    expect(await screen.findByRole('region', { name: 'Filtros' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Registros da auditoria' })).toBeInTheDocument();
  });

  it('RNF33: as notificações têm o cartão Avisos com a ação e o estado vazio', async () => {
    fakeApi({ '/notifications': [], '/notifications/summary': { unread: 0 } }, {}, manager);
    await renderRoute('/notificacoes');
    const card = await screen.findByRole('region', { name: 'Avisos' });
    expect(
      within(card).getByRole('button', { name: 'Marcar todas como lidas' }),
    ).toBeInTheDocument();
    expect(await within(card).findByText('Nenhuma notificação.')).toBeInTheDocument();
  });

  it('RNF33: as configurações mostram o cartão de carregamento antes dos dados', async () => {
    fakeApi({}, {}, admin);
    await renderRoute('/configuracoes');
    expect(
      await screen.findByRole('region', { name: 'Funcionamento e limites' }),
    ).toBeInTheDocument();
  });
});
