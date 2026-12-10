import userEvent from '@testing-library/user-event';
import { screen, waitFor } from '@testing-library/react';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { today } from '@/lib/date';
import { fakeApi, manager, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';
import { booking, camera, car, desk, me, people, resource, room } from '@/test/reservations';

const inactive = resource('x', 'Sala Fechada', { isActive: false });
const reads = {
  '/resources': [room, desk, camera, car, inactive],
  '/reservations/people': people,
  '/reservations/r1': booking(),
};
const created = () => HttpResponse.json({ id: 'r1', status: 'pending', version: 1 });

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

/** Abre o calendário do campo, anda até o mês do dia e clica nele (R.10). */
async function pickDay(user: ReturnType<typeof userEvent.setup>, label: string, day: string) {
  await user.click(screen.getByLabelText(label));
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  const target = `${MONTHS[month - 1] ?? ''} ${String(year)}`;
  for (let step = 0; step < 80 && screen.getByRole('status').textContent !== target; step += 1) {
    await user.click(screen.getByRole('button', { name: /próximo mês|next month/i }));
  }
  await user.click(
    screen.getByRole('button', {
      // `(^|\\D)` evita que o 8 case com o 28.
      name: new RegExp(`(^|\\D)${String(date)} de ${MONTHS[month - 1] ?? ''} de ${String(year)}`),
    }),
  );
}

describe('nova reserva', () => {
  it('UC14, RF86: sala e estação reservam no mapa sem sair de "Nova reserva"', async () => {
    const agenda = (resource: object) => ({ resource, businessHours: [], entries: [] });
    for (const [category, name, chosen] of [
      ['Salas', 'Sala Aurora (Sala)', room],
      ['Estações de trabalho', 'Estação 1 (Estação de trabalho)', desk],
    ] as const) {
      fakeApi({ ...reads, [`/resources/${chosen.id}/agenda`]: agenda(chosen) }, {}, me);
      const { user, router, unmount } = await renderRoute('/reservas/nova?data=2030-01-07');

      const step = () => screen.getByRole('listitem', { current: 'step' });
      const card = await screen.findByRole('button', { name: `${category}: 1 recurso` });
      expect(step()).toHaveTextContent('Categoria');
      await user.click(card);
      expect(step()).toHaveTextContent('Recurso');
      expect(screen.queryByRole('button', { name: /Fechada/ })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name }));

      expect(await screen.findByRole('button', { name: '‹ Voltar aos recursos' })).toBeVisible();
      expect(step()).toHaveTextContent('Data e horário');
      expect(router.state.location.pathname).toBe('/reservas/nova');
      expect(screen.queryByRole('region', { name: 'Agenda' })).not.toBeInTheDocument();
      unmount();
    }
  });

  it('UC14: o formulário por hora cobra início e fim em ordem', async () => {
    fakeApi(reads, {}, me);
    const { user } = await renderRoute('/reservas/nova?recurso=q1&data=2030-01-07');

    await user.click(await screen.findByRole('button', { name: 'Continuar' }));
    expect(await screen.findByText('Informe o início.')).toBeInTheDocument();
    expect(screen.getByText('Informe o fim.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Início'), '10:00');
    await user.type(screen.getByLabelText('Fim'), '09:00');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByText('O fim precisa ser depois do início.')).toBeInTheDocument();
  });

  it('RNF07: repete a chave no mesmo pedido e troca quando ele muda', async () => {
    const calls = fakeApi(
      reads,
      { 'POST /reservations': () => refuse('SLOT_UNAVAILABLE', 409) },
      me,
    );
    const { user } = await renderRoute('/reservas/nova?recurso=q1&data=2030-01-07');

    await user.type(await screen.findByLabelText('Início'), '10:00');
    await user.type(screen.getByLabelText('Fim'), '11:00');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    let submit = screen.getByRole('button', { name: 'Reservar' });
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      await user.click(submit);
      await waitFor(() => {
        expect(writesOf(calls)).toHaveLength(attempt);
        expect(submit).toBeEnabled();
      });
    }
    expect(screen.getByRole('alert')).toHaveTextContent('não está mais disponível');
    await user.click(screen.getByRole('button', { name: '‹ Voltar à data e horário' }));
    await user.clear(screen.getByLabelText('Fim'));
    await user.type(screen.getByLabelText('Fim'), '12:00');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    submit = screen.getByRole('button', { name: 'Reservar' });
    await user.click(submit);
    await waitFor(() => {
      expect(writesOf(calls)).toHaveLength(3);
    });

    const keys = writesOf(calls).map((call) => (call.body as { commandId: string }).commandId);
    expect(keys[0]).toBe(keys[1]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  it('RF24: o gerente reserva unidades em nome de outra pessoa', async () => {
    const calls = fakeApi(reads, { 'POST /reservations': created }, manager);
    const { user } = await renderRoute('/reservas/nova?recurso=q1&data=2030-01-07');

    const units = await screen.findByLabelText('Unidades');
    await user.clear(units);
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByText('Informe um número a partir de 1.')).toBeInTheDocument();
    await user.type(units, '2');
    await user.type(screen.getByLabelText('Início'), '10:00');
    await user.type(screen.getByLabelText('Fim'), '11:00');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    await user.type(screen.getByLabelText('Reservar em nome de (opcional)'), 'a');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Lia (Dados)' }));
    await user.type(screen.getByLabelText('Reservar em nome de (opcional)'), 'a');
    await user.click(await screen.findByRole('button', { name: 'Adicionar Bia (sem equipe)' }));
    await user.click(screen.getByRole('button', { name: 'Reservar' }));

    await waitFor(() => {
      expect(writesOf(calls)[0]?.body).toMatchObject({ ownerId: 'p2', quantity: 2 });
    });
  });

  it('RF23: veículo é reservado por dia', async () => {
    const calls = fakeApi(
      { ...reads, '/reservations/people': [] },
      { 'POST /reservations': () => refuse('ADVANCE_LIMIT_EXCEEDED') },
      manager,
    );
    const { user } = await renderRoute('/reservas/nova?recurso=v1');

    await screen.findByLabelText('Primeiro dia');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByText('Informe a data.')).toBeInTheDocument();
    expect(screen.getByText('Informe o último dia.')).toBeInTheDocument();
    await pickDay(user, 'Primeiro dia', '2030-01-08');
    await pickDay(user, 'Último dia', '2030-01-07');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(
      await screen.findByText('O último dia não pode ser antes do primeiro.'),
    ).toBeInTheDocument();
    await pickDay(user, 'Último dia', '2030-01-09');
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    await user.type(screen.getByLabelText('Reservar em nome de (opcional)'), 'zz');
    expect(await screen.findByText('Ninguém encontrado.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reservar' }));

    await waitFor(() => {
      expect(writesOf(calls)[0]?.body).toMatchObject({
        startDate: '2030-01-08',
        endDate: '2030-01-09',
      });
    });
  }, 30_000);

  it('RF85: reserva por dia não aceita começar hoje', async () => {
    const calls = fakeApi(reads, {}, me);
    const { user } = await renderRoute(`/reservas/nova?recurso=v1&data=${today()}`);

    await user.click(await screen.findByRole('button', { name: 'Continuar' }));

    expect(await screen.findByText(/a partir de amanhã/)).toBeInTheDocument();
    expect(writesOf(calls)).toEqual([]);
  });

  it('RNF14: troca de recurso e volta às categorias', async () => {
    fakeApi(reads, {}, me);
    const { user, router } = await renderRoute('/reservas/nova?recurso=v1');

    await user.click(await screen.findByRole('button', { name: '‹ Voltar aos recursos' }));

    expect(await screen.findByRole('group', { name: 'Recurso' })).toBeInTheDocument();
    expect(router.state.location.search).toEqual({ categoria: 'vehicle' });
    await user.click(screen.getByRole('button', { name: '‹ Voltar às categorias' }));
    expect(await screen.findByRole('list', { name: 'Categorias' })).toBeInTheDocument();
    expect(router.state.location.search).toEqual({});
  });

  it('RF80: bloqueado não reserva', async () => {
    fakeApi(reads, {}, { ...me, isBlocked: true });
    await renderRoute('/reservas/nova');

    expect(await screen.findByRole('status')).toHaveTextContent('bloqueada para novas reservas');
    expect(screen.queryByRole('button', { name: 'Reservar' })).not.toBeInTheDocument();
  });

  it('UC14: sem recurso disponível e com erro', async () => {
    fakeApi({ '/resources': [] }, {}, me);
    await renderRoute('/reservas/nova');

    expect(await screen.findByText('Nenhum recurso disponível para reserva.')).toBeInTheDocument();
  });
});
