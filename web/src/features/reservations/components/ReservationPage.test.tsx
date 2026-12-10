import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/test/msw/server';
import { fakeApi, manager, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';
import { booking, camera, car, desk, me, meeting, people, room } from '@/test/reservations';

const resources = [room, desk, camera, car];
const reads = (reservation: object) => ({
  '/resources': resources,
  '/reservations/people': people,
  '/reservations/r1': reservation,
});

describe('detalhe da reserva', () => {
  it('UC17, RNF08: altera enviando a versão lida', async () => {
    const calls = fakeApi(reads(booking({ version: 4 })), {}, me);
    const { user } = await renderRoute('/reservas/r1');
    const start = await screen.findByLabelText('Início');

    expect(start).toHaveValue('09:00');
    await user.clear(start);
    await user.type(start, '08:30');
    await user.click(screen.getByRole('button', { name: 'Salvar alteração' }));

    expect(await screen.findByText('Reserva alterada.')).toBeInTheDocument();
    expect(writesOf(calls)).toEqual([
      {
        method: 'PATCH',
        path: '/reservations/r1',
        body: {
          version: 4,
          resourceId: 'e1',
          startAt: '2030-01-07T08:30:00-03:00',
          endAt: '2030-01-07T10:00:00-03:00',
        },
      },
    ]);
  });

  it('UC17: só o período muda; o recurso e as unidades ficam, e a recusa aparece', async () => {
    const equipment = booking({
      resource: { id: 'q1', name: 'Câmera', category: 'equipment', bookingMode: 'hourly' },
      quantity: 3,
    });
    const calls = fakeApi(
      reads(equipment),
      { 'PATCH /reservations/r1': () => refuse('VERSION_CONFLICT', 409) },
      manager,
    );
    const { user } = await renderRoute('/reservas/r1');

    const section = await screen.findByRole('region', { name: 'Alterar reserva' });
    expect(await within(section).findByText(/Equipamento ·/)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Recurso' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Unidades')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Salvar alteração' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('alterada por outra pessoa');
    expect(writesOf(calls)[0]?.body).toMatchObject({ resourceId: 'q1', quantity: 3 });
  });

  it('UC18: cancela com motivo opcional', async () => {
    const calls = fakeApi(reads(booking()), {}, me);
    const { user } = await renderRoute('/reservas/r1');

    await user.click(await screen.findByRole('button', { name: 'Cancelar reserva' }));
    await user.click(screen.getByRole('button', { name: 'Voltar' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar reserva' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));
    await user.type(screen.getByLabelText('Motivo (opcional)'), ' Mudou ');
    await user.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

    await waitFor(() => {
      expect(writesOf(calls).map((call) => call.body)).toEqual([{}, { reason: 'Mudou' }]);
    });
  });

  it('UC15, RF36, RF74: dono colaborador troca participantes, mas não altera a sala', async () => {
    const calls = fakeApi(reads(meeting({ participants: [{ id: 'p1', name: 'Lia' }] })), {}, me);
    const { user } = await renderRoute('/reservas/r1');

    expect(await screen.findByText('Participantes: Lia')).toBeInTheDocument();
    expect(screen.getByText(/só podem ser alteradas por um gerente/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar alteração' })).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Incluir participante'), 'bi');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Bia (sem equipe)' }));
    await user.click(screen.getByRole('button', { name: 'Salvar participantes' }));

    await waitFor(() => {
      expect(writesOf(calls)).toEqual([
        {
          method: 'PUT',
          path: '/reservations/r1/participants',
          body: { participantIds: ['p1', 'p2'], version: 1 },
        },
      ]);
    });
  });

  it('UC19, RF34: o participante só sai da reserva', async () => {
    const calls = fakeApi(
      reads(meeting({ owner: { id: 'p1', name: 'Lia' }, participating: true, canManage: false })),
      { 'POST /reservations/r1/leave': () => refuse('LEAVE_DEADLINE_PASSED') },
      me,
    );
    const { user } = await renderRoute('/reservas/r1');

    await user.click(await screen.findByRole('button', { name: 'Sair da reserva' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('até 1 hora antes');
    expect(screen.queryByRole('button', { name: 'Cancelar reserva' })).not.toBeInTheDocument();
    expect(writesOf(calls)).toHaveLength(1);
  });

  it('RF36: o gerente altera a sala de aprovação sem mexer nos participantes', async () => {
    const calls = fakeApi(reads(meeting()), {}, manager);
    const { user } = await renderRoute('/reservas/r1');

    await user.click(await screen.findByRole('button', { name: 'Salvar alteração' }));

    await waitFor(() => {
      expect(writesOf(calls)).toHaveLength(1);
    });
    expect(writesOf(calls)[0]?.body).not.toHaveProperty('participantIds');
  });

  it('RF23: reserva por dia mostra o último dia usado', async () => {
    const daily = booking({
      resource: { id: 'v1', name: 'Gol', category: 'vehicle', bookingMode: 'daily' },
      startAt: '2030-01-07T03:00:00Z',
      endAt: '2030-01-09T03:00:00Z',
    });
    // Sem o recurso na lista, o cartão ainda diz a categoria e dá para salvar.
    const calls = fakeApi({ ...reads(daily), '/resources': [room] }, {}, manager);
    const { user } = await renderRoute('/reservas/r1');

    // RF91: o período atual vem marcado no calendário.
    const days = within(await screen.findByRole('group', { name: 'Dias' }));
    expect(days.getByText(/Último dia: 08 de janeiro de 2030/)).toBeInTheDocument();
    expect(screen.getByText('07 de janeiro de 2030 até 08 de janeiro de 2030')).toBeInTheDocument();
    const section = screen.getByRole('region', { name: 'Alterar reserva' });
    expect(within(section).getByText('Veículo')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Salvar alteração' }));
    await waitFor(() => {
      expect(writesOf(calls)[0]?.body).toMatchObject({
        startDate: '2030-01-07',
        endDate: '2030-01-08',
      });
    });
  });

  it('RF91: na alteração por dia, o período novo é escolhido no calendário', async () => {
    const daily = booking({
      resource: { id: 'v1', name: 'Gol', category: 'vehicle', bookingMode: 'daily' },
      startAt: '2030-01-07T03:00:00Z',
      endAt: '2030-01-09T03:00:00Z',
    });
    const calls = fakeApi({ ...reads(daily), '/resources': [room] }, {}, manager);
    const { user, queryClient } = await renderRoute('/reservas/r1');
    const days = () => within(screen.getByRole('group', { name: 'Dias' }));

    await screen.findByRole('group', { name: 'Dias' });
    // O calendário é recriado a cada leitura que chega: clicar só com a tela parada.
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0);
    });
    await user.click(days().getByRole('button', { name: /(^|\D)14 de janeiro de 2030/ }));
    await user.click(screen.getByRole('button', { name: 'Salvar alteração' }));
    expect(await screen.findByText('Informe o último dia.')).toBeInTheDocument();
    // RNF32: o erro está ligado ao grupo e o foco vai para ele.
    const group = screen.getByRole('group', { name: 'Dias' });
    expect(group).toHaveAccessibleDescription('Informe o último dia.');
    expect(group).toHaveFocus();
    await user.click(days().getByRole('button', { name: /(^|\D)15 de janeiro de 2030/ }));
    await user.click(screen.getByRole('button', { name: 'Salvar alteração' }));

    await waitFor(() => {
      expect(writesOf(calls)[0]?.body).toMatchObject({
        startDate: '2030-01-14',
        endDate: '2030-01-15',
      });
    });
  });

  it('reserva encerrada não oferece ações', async () => {
    fakeApi(reads(booking({ status: 'canceled', statusReason: 'Recurso inativado' })), {}, me);
    await renderRoute('/reservas/r1');

    expect(await screen.findByText('Motivo: Recurso inativado')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar reserva' })).not.toBeInTheDocument();
  });

  it('RF80: bloqueado vê o aviso no lugar das ações', async () => {
    fakeApi(reads(booking()), {}, { ...me, isBlocked: true });
    await renderRoute('/reservas/r1');

    expect(await screen.findByRole('status')).toHaveTextContent('bloqueada');
    expect(screen.queryByRole('button', { name: 'Cancelar reserva' })).not.toBeInTheDocument();
  });

  it('mostra a reserva que não existe para quem consulta', async () => {
    fakeApi(reads(refuse('RESERVATION_NOT_FOUND', 404)), {}, me);
    await renderRoute('/reservas/r1');

    expect(await screen.findByRole('alert')).toHaveTextContent('Reserva não encontrada.');
  });

  it('UC19: quem sai volta para a lista, sem erro na tela', async () => {
    const part = meeting({ owner: { id: 'p1', name: 'Lia' }, participating: true });
    fakeApi({ ...reads(part), '/reservations/mine': [] }, {}, me);
    const { user, router } = await renderRoute('/reservas/r1');

    await user.click(await screen.findByRole('button', { name: 'Sair da reserva' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/reservas');
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('RNF02: gerente que só participa não vê as ações de quem responde pela reserva', async () => {
    fakeApi(reads(meeting({ participating: true, canManage: false })), {}, manager);
    await renderRoute('/reservas/r1');

    expect(await screen.findByRole('button', { name: 'Sair da reserva' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancelar reserva' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar alteração' })).not.toBeInTheDocument();
  });

  it('UC15, UC17: a versão nova não duplica blocos nem apaga o aviso de alteração', async () => {
    let version = 1;
    server.use(
      http.get('/api/auth/me', () => HttpResponse.json(manager)),
      http.get('/api/resources', () => HttpResponse.json(resources)),
      http.get('/api/reservations/r1', () => HttpResponse.json(meeting({ version }))),
      http.get('/api/notifications/summary', () => HttpResponse.json({ unread: 0 })),
      http.patch('/api/reservations/r1', () => {
        version += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = await renderRoute('/reservas/r1');

    await user.click(await screen.findByRole('button', { name: 'Salvar alteração' }));

    expect(await screen.findByText('Reserva alterada.')).toBeInTheDocument();
    expect(screen.getAllByRole('region', { name: 'Participantes' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Salvar participantes' })).toHaveLength(1);
  });
});
