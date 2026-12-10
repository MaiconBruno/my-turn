import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderRoute } from '@/test/render';

describe('vitrine de componentes globais (/componentes)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('mostra cada grupo de componente de uso global', async () => {
    await renderRoute('/componentes');

    expect(
      await screen.findByRole('heading', { name: 'Componentes de uso global' }),
    ).toBeInTheDocument();
    for (const title of [
      'Grade bento (BentoGrid e BentoCard)',
      'Botões',
      'Campos de formulário',
      'Aviso de sucesso (toast)',
      'Mensagem de erro',
      'Ajuda (InfoTip)',
      'Lista com os quatro estados (QueryList)',
      'Confirmação de impacto (ImpactConfirm)',
      'Agenda (ADR 0011)',
      'Selo de estado (StatusBadge)',
      'Seletor de data (AgendaCalendar)',
      'Linha do tempo de avisos',
      'Moldura da área logada (AppShell)',
    ]) {
      expect(screen.getByRole('region', { name: title })).toBeInTheDocument();
    }
  });

  it('R.7: o botão da vitrine mostra o toast de sucesso', async () => {
    const { user } = await renderRoute('/componentes');

    await user.click(await screen.findByRole('button', { name: 'Mostrar aviso' }));

    expect(await screen.findByText('Ação concluída.')).toBeInTheDocument();
  });

  it('mostra os quatro estados da lista: carregando, erro, vazia e com dados', async () => {
    await renderRoute('/componentes');

    expect(await screen.findByText('Carregando…')).toBeInTheDocument();
    expect(await screen.findByText('Sala de reuniões A')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Itens com dados' })).toBeInTheDocument();
    expect(await screen.findByText('Nada por aqui.')).toBeInTheDocument();
    expect(
      within(
        screen.getByRole('region', { name: 'Lista com os quatro estados (QueryList)' }),
      ).getByRole('alert'),
    ).toHaveTextContent('Não foi possível concluir a operação.');
  });

  it('abre a confirmação de impacto de exemplo', async () => {
    const { user } = await renderRoute('/componentes');

    await user.click(await screen.findByRole('button', { name: 'Abrir confirmação de exemplo' }));

    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText(/Ana Souza/)).toBeInTheDocument();
  });

  it('mostra a agenda de exemplo com reserva e horário ocupado', async () => {
    await renderRoute('/componentes');

    expect(await screen.findByText('Ana Souza')).toBeInTheDocument();
    expect(screen.getAllByText('Ocupado').length).toBeGreaterThan(0);
  });

  it('RNF33: mostra os quatro selos de estado e o desconhecido', async () => {
    await renderRoute('/componentes');
    const region = await screen.findByRole('region', { name: 'Selo de estado (StatusBadge)' });

    for (const label of [
      'Aguardando aprovação',
      'Confirmada',
      'Recusada',
      'Cancelada',
      'Status desconhecido',
    ]) {
      expect(within(region).getByText(label)).toBeInTheDocument();
    }
  });

  it('RF22: o seletor de data da vitrine troca o dia escolhido', async () => {
    const { user } = await renderRoute('/componentes');
    const region = await screen.findByRole('region', { name: 'Seletor de data (AgendaCalendar)' });
    const days = within(region).getAllByRole('gridcell');
    const target = days.find((cell) => cell.getAttribute('aria-selected') !== 'true');

    await user.click(within(target as HTMLElement).getByRole('button'));

    expect(within(region).getByRole('gridcell', { selected: true })).toHaveTextContent(
      new RegExp(`^${target?.textContent ?? ''}$`),
    );
  });

  it('UC22: a linha do tempo mostra o aviso não lido e o lido', async () => {
    await renderRoute('/componentes');
    const region = await screen.findByRole('region', { name: 'Linha do tempo de avisos' });

    expect(within(region).getByText(/Não lida:/)).toBeInTheDocument();
    expect(within(region).getByText(/foi recusada/)).toBeInTheDocument();
  });

  it('só responde em desenvolvimento: fora dele, a rota dá página não encontrada', async () => {
    vi.stubEnv('DEV', false);
    await renderRoute('/componentes');

    expect(
      await screen.findByRole('heading', { name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });
});
