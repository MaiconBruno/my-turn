import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi } from '@/test/admin';
import { renderRoute } from '@/test/render';
import { actionLabel } from '../labels';

const page = {
  items: [
    {
      id: 'a1',
      type: 'refusal',
      area: 'teams',
      action: 'LAST_TEAM_MANAGER',
      actorName: 'Ada',
      details: { path: '/api/teams' },
      createdAt: '2027-01-04T12:00:00Z',
    },
    {
      id: 'a2',
      type: 'automatic',
      area: 'reservations',
      action: 'reservation_canceled',
      actorName: null,
      details: null,
      createdAt: '2027-01-04T11:00:00Z',
    },
  ],
  total: 120,
  page: 1,
  pageSize: 50,
};

describe('tela de auditoria', () => {
  it('UC23: mostra a recusa com a mensagem do catálogo e quem fez', async () => {
    fakeApi({ '/audit': page });
    await renderRoute('/auditoria');

    expect(await screen.findByText(/ficaria sem gerente/)).toBeInTheDocument();
    expect(screen.getByText(/Sistema/)).toBeInTheDocument();
    expect(screen.getByText('Reserva cancelada')).toBeInTheDocument();
    expect(screen.queryByText('reservation_canceled')).not.toBeInTheDocument();
    expect(screen.getByText('Detalhes')).toBeInTheDocument();
    expect(screen.getByText('Página 1 de 3')).toBeInTheDocument();
  });

  it('RNF30: o e-mail dos detalhes aparece mascarado, do jeito que a API devolveu', async () => {
    const masked = { ...page.items[0], details: { target: 'jo***@falqon.test' } };
    fakeApi({ '/audit': { ...page, items: [masked] } });
    await renderRoute('/auditoria');

    expect(await screen.findByText(/jo\*\*\*@falqon\.test/)).toBeInTheDocument();
  });

  it('RF45: filtros e página ficam na URL', async () => {
    const calls = fakeApi({ '/audit': page });
    const { user, router } = await renderRoute('/auditoria?tipo=x&area=y&pagina=0');
    await screen.findByText('Página 1 de 3');

    await user.selectOptions(screen.getByLabelText('Tipo'), 'refusal');
    await user.selectOptions(screen.getByLabelText('Área'), 'teams');
    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ tipo: 'refusal', area: 'teams', pagina: 2 });
    });
    await user.click(await screen.findByRole('button', { name: 'Anterior' }));
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ tipo: 'refusal', area: 'teams' });
    });
    expect(calls.map((c) => c.path)).toContain('/audit?type=refusal&area=teams&page=2');
    await user.selectOptions(screen.getByLabelText('Tipo'), '');
    await user.selectOptions(screen.getByLabelText('Área'), '');
    await waitFor(() => {
      expect(router.state.location.search).toEqual({});
    });
  });

  it('mostra a lista vazia', async () => {
    fakeApi({ '/audit': { items: [], total: 0, page: 1, pageSize: 50 } });
    await renderRoute('/auditoria');

    expect(await screen.findByText(/Nenhum registro/)).toBeInTheDocument();
  });
});

describe('rótulo da ação', () => {
  it('RF45: código desconhecido aparece como veio, sem quebrar', () => {
    expect(actionLabel('resource_deactivated')).toBe('Recurso inativado');
    expect(actionLabel('nova_acao')).toBe('nova_acao');
  });
});
