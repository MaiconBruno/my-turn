import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { admin, fakeApi, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';

const me = { ...admin, role: 'collaborator' };
const notice = (id: string, extra: object = {}) => ({
  id,
  type: 'approval_decided',
  message: `Aviso ${id}`,
  payload: { reservationId: 'r1' },
  readAt: null,
  createdAt: '2027-01-04T12:00:00Z',
  ...extra,
});
const list = [
  notice('n1'),
  notice('n2', {
    type: 'participant_removed',
    readAt: '2027-01-04T13:00:00Z',
    createdAt: '2027-01-02T12:00:00Z',
  }),
];
const summary = { unread: 1, teamChange: null };
const reads = {
  '/notifications': list,
  '/notifications/summary': summary,
  '/reservations/mine': [],
};

describe('notificações', () => {
  it('UC22, RF41, RF44: o sininho conta, resume e marca como lida no clique', async () => {
    const calls = fakeApi(reads, {}, me);
    const { user } = await renderRoute('/');

    await user.click(await screen.findByRole('button', { name: 'Notificações: 1 não lida(s)' }));
    await user.click(await screen.findByRole('button', { name: /Não lida:.*Aviso n1/ }));
    await user.click(screen.getByRole('button', { name: 'Aviso n2' }));
    await user.click(screen.getByRole('button', { name: 'Marcar todas como lidas' }));

    await waitFor(() => {
      expect(writesOf(calls).map((call) => call.path)).toEqual([
        '/notifications/n1/read',
        '/notifications/read-all',
      ]);
    });
    expect(calls.some((call) => call.path === '/notifications?limit=5')).toBe(true);
    await user.click(screen.getByRole('link', { name: 'Ver todas' }));
    expect(await screen.findByRole('heading', { name: 'Notificações' })).toBeInTheDocument();
  });

  it('UC22: o sininho avisa quando não há nada', async () => {
    fakeApi({ ...reads, '/notifications': [] }, {}, me);
    const { user } = await renderRoute('/');

    await user.click(await screen.findByRole('button', { name: /^Notificações/ }));

    expect(await screen.findByText('Nenhuma notificação.')).toBeInTheDocument();
  });

  it('UC22, RF43: a linha do tempo agrupa por dia e liga à reserva', async () => {
    const calls = fakeApi(reads, {}, me);
    const { user } = await renderRoute('/notificacoes');
    const first = await screen.findByRole('region', { name: '04 de janeiro de 2027' });

    expect(screen.getByRole('region', { name: '02 de janeiro de 2027' })).toBeInTheDocument();
    // Quem foi removido não recebe o link da reserva.
    expect(screen.getAllByRole('link', { name: 'Ver reserva' })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Marcar todas como lidas' }));
    await user.click(within(first).getByRole('button', { name: /Não lida:.*Aviso n1/ }));
    await user.click(within(first).getByRole('link', { name: 'Ver reserva' }));

    await waitFor(() => {
      expect(writesOf(calls).map((call) => call.path)).toContain('/notifications/n1/read');
    });
  });

  it('RNF33: o ponto da linha do tempo é cheio no aviso não lido e apagado no lido', async () => {
    fakeApi(reads, {}, me);
    await renderRoute('/notificacoes');
    const unread = within(await screen.findByRole('region', { name: '04 de janeiro de 2027' }));
    const read = within(screen.getByRole('region', { name: '02 de janeiro de 2027' }));

    const dot = (item: HTMLElement) => item.closest('li')?.querySelector('[aria-hidden="true"]');
    expect(dot(unread.getByRole('button', { name: /Aviso n1/ }))).toHaveClass('bg-primary');
    expect(dot(read.getByRole('button', { name: 'Aviso n2' }))).toHaveClass('bg-border');
    // O estado não depende só da cor: o aviso não lido também é anunciado em texto.
    expect(unread.getByText('Não lida:')).toBeInTheDocument();
  });

  it('UC22: linha do tempo vazia e com erro', async () => {
    fakeApi({ ...reads, '/notifications': [] }, {}, me);
    await renderRoute('/notificacoes');
    expect(await screen.findByText('Nenhuma notificação.')).toBeInTheDocument();
  });

  it('UC22: mostra o erro ao carregar', async () => {
    fakeApi({ ...reads, '/notifications': refuse('INTERNAL_ERROR', 500) }, {}, me);
    await renderRoute('/notificacoes');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível');
  });

  it('UC09, RF76: a mudança de equipe só sai com a confirmação', async () => {
    const calls = fakeApi(
      {
        ...reads,
        '/notifications/summary': {
          unread: 1,
          teamChange: { id: 't1', message: 'Agora você está na equipe Dados.' },
        },
      },
      {},
      me,
    );
    const { user } = await renderRoute('/');
    const dialog = await screen.findByRole('alertdialog', { name: 'Mudança de equipe' });

    await user.keyboard('{Escape}');
    expect(dialog).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar leitura' }));

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        { method: 'POST', path: '/notifications/t1/read', body: null },
      ]);
    });
  });
});
