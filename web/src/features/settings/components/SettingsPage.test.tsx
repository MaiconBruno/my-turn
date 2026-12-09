import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, refuse, writesOf } from '@/test/admin';
import { renderRoute } from '@/test/render';

const settings = {
  businessHours: [{ weekday: 1, opensAt: '08:00', closesAt: '18:00' }],
  categoryRules: [{ category: 'room', maxAdvanceDays: 30, maxActiveReservations: 5 }],
};

describe('tela de configurações', () => {
  it('UC12, RF71: salva o horário depois de mostrar o impacto', async () => {
    const calls = fakeApi(
      { '/settings': settings },
      { 'POST /settings/business-hours/preview': () => Response.json([]) },
    );
    const { user } = await renderRoute('/configuracoes');

    await user.click(await screen.findByRole('checkbox', { name: 'Terça' }));
    const opens = screen.getByLabelText('Abertura Terça');
    await user.clear(opens);
    await user.type(opens, '09:00');
    await user.click(screen.getByRole('button', { name: 'Salvar horários' }));
    const dialog = within(await screen.findByRole('alertdialog'));
    await dialog.findByText('Nenhuma reserva futura é afetada.');
    await user.click(dialog.getByRole('button', { name: 'Confirmar' }));

    await waitFor(() => {
      expect(writesOf(calls).at(-1)).toEqual({
        method: 'PUT',
        path: '/settings/business-hours',
        body: {
          days: [
            { weekday: 1, opensAt: '08:00', closesAt: '18:00' },
            { weekday: 2, opensAt: '09:00', closesAt: '18:00' },
          ],
          confirmImpact: true,
        },
      });
    });
  });

  it('RF20: não deixa fechar antes de abrir; a mudança fecha a confirmação', async () => {
    fakeApi(
      { '/settings': settings },
      { 'POST /settings/business-hours/preview': () => Response.json([]) },
    );
    const { user } = await renderRoute('/configuracoes');
    await user.click(await screen.findByRole('button', { name: 'Salvar horários' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Voltar' }),
    );

    const closes = screen.getByLabelText('Fechamento Segunda');
    await user.clear(closes);
    await user.type(closes, '07:00');

    expect(screen.getByRole('alert')).toHaveTextContent('depois do de abertura');
    expect(screen.getByRole('button', { name: 'Salvar horários' })).toBeDisabled();
  });

  it('RF20: salva antecedência e limites', async () => {
    const calls = fakeApi({ '/settings': settings });
    const { user } = await renderRoute('/configuracoes');
    const advance = await screen.findByLabelText('Sala: antecedência máxima (dias)');
    const save = screen.getByRole('button', { name: 'Salvar limites' });

    await user.clear(advance);
    expect(save).toBeDisabled();
    await user.type(advance, '10');
    const limit = screen.getByLabelText('Sala: reservas ativas por pessoa (máximo)');
    await user.clear(limit);
    await user.type(limit, '2');
    await user.click(save);

    expect(await screen.findByRole('status')).toHaveTextContent('Limites salvos.');
    expect(writesOf(calls)).toEqual([
      {
        method: 'PUT',
        path: '/settings/category-rules',
        body: { rules: [{ category: 'room', maxAdvanceDays: 10, maxActiveReservations: 2 }] },
      },
    ]);
  });

  it('mostra o erro de carregamento', async () => {
    fakeApi({ '/settings': refuse('INTERNAL_ERROR', 500) });
    await renderRoute('/configuracoes');

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível');
  });

  it('RF71: ao voltar à tela, o formulário parte do que está salvo agora', async () => {
    const reads: Record<string, unknown> = { '/settings': settings, '/resources': [] };
    fakeApi(reads);
    const { router } = await renderRoute('/configuracoes');
    await screen.findByLabelText('Sala: antecedência máxima (dias)');

    await router.navigate({ to: '/recursos' });
    await screen.findByRole('heading', { name: 'Recursos', level: 1 });
    reads['/settings'] = {
      ...settings,
      categoryRules: [{ category: 'room', maxAdvanceDays: 45, maxActiveReservations: 5 }],
    };
    await router.navigate({ to: '/configuracoes' });

    expect(await screen.findByLabelText('Sala: antecedência máxima (dias)')).toHaveValue(45);
  });

  it('UC12, RF20, RF71: cada campo explica para que serve, com clique ou toque', async () => {
    fakeApi({ '/settings': settings });
    const { user } = await renderRoute('/configuracoes');

    expect(await screen.findByRole('group', { name: 'Sala' })).toBeInTheDocument();
    expect(screen.getByText(/valem só para reservas novas/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sobre a antecedência máxima de Sala' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Até quantos dias à frente');
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Sobre o limite de reservas de Sala' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('O administrador não tem limite');
  });
});
