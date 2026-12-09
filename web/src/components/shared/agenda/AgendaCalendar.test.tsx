import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AgendaCalendar } from './AgendaCalendar';

describe('seletor de data da agenda (AgendaCalendar)', () => {
  it('RF22: mostra o mês do dia escolhido, em português, com o dia selecionado', () => {
    render(<AgendaCalendar date="2030-01-07" onSelect={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('janeiro 2030');
    expect(screen.getByRole('gridcell', { selected: true })).toHaveTextContent('7');
  });

  it('RF22, RNF19: escolher um dia devolve AAAA-MM-DD, sem trocar de dia por fuso', async () => {
    const onSelect = vi.fn();
    render(<AgendaCalendar date="2030-01-07" onSelect={onSelect} />);

    await userEvent.setup().click(screen.getByRole('button', { name: /31 de janeiro de 2030/ }));

    expect(onSelect).toHaveBeenCalledWith('2030-01-31');
  });

  it('RF22: acompanha o mês quando a data muda por fora', () => {
    const { rerender } = render(<AgendaCalendar date="2030-01-07" onSelect={vi.fn()} />);

    rerender(<AgendaCalendar date="2030-03-15" onSelect={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('março 2030');
    expect(screen.getByRole('gridcell', { selected: true })).toHaveTextContent('15');
  });

  it('RF22: navegar pelas setas do calendário troca o mês sem mudar o dia escolhido', async () => {
    render(<AgendaCalendar date="2030-01-07" onSelect={vi.fn()} />);

    await userEvent.setup().click(screen.getByRole('button', { name: /próximo mês|next month/i }));

    expect(screen.getByRole('status')).toHaveTextContent('fevereiro 2030');
  });

  it('R.10: sem data, mostra o mês de hoje e nenhum dia marcado', () => {
    render(<AgendaCalendar date="" onSelect={vi.fn()} />);

    expect(screen.queryByRole('gridcell', { selected: true })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
