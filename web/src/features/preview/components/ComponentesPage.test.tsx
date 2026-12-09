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
      'Mensagem de erro',
      'Ajuda (InfoTip)',
      'Lista com os quatro estados (QueryList)',
      'Confirmação de impacto (ImpactConfirm)',
      'Agenda (ADR 0011)',
      'Moldura da área logada (AppShell)',
    ]) {
      expect(screen.getByRole('region', { name: title })).toBeInTheDocument();
    }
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

  it('só responde em desenvolvimento: fora dele, a rota dá página não encontrada', async () => {
    vi.stubEnv('DEV', false);
    await renderRoute('/componentes');

    expect(
      await screen.findByRole('heading', { name: 'Página não encontrada' }),
    ).toBeInTheDocument();
  });
});
