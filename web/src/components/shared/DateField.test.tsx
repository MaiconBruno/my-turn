import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DateField } from './DateField';

describe('R.10: campo de data com calendário (ADR 0011, RNF19)', () => {
  it('RF23: mostra o dia por extenso, ou o convite quando ainda não há dia', () => {
    const { rerender } = render(
      <DateField id="d" label="Data" value="2030-01-07" onChange={vi.fn()} />,
    );
    expect(screen.getByLabelText('Data')).toHaveTextContent('07 de janeiro de 2030');

    rerender(<DateField id="d" label="Data" value="" onChange={vi.fn()} />);
    expect(screen.getByLabelText('Data')).toHaveTextContent('Escolha o dia');
  });

  it('RF23, RNF19: escolher um dia no calendário devolve AAAA-MM-DD e fecha o calendário', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateField id="d" label="Data" value="2030-01-07" onChange={onChange} />);

    await user.click(screen.getByLabelText('Data'));
    await user.click(screen.getByRole('button', { name: /31 de janeiro de 2030/ }));

    expect(onChange).toHaveBeenCalledWith('2030-01-31');
    expect(
      screen.queryByRole('button', { name: /próximo mês|next month/i }),
    ).not.toBeInTheDocument();
  });

  it('RNF32: o erro fica ligado ao campo e marca aria-invalid', () => {
    render(<DateField id="d" label="Data" value="" onChange={vi.fn()} error="Informe a data." />);

    const field = screen.getByLabelText('Data');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Escolha o dia Informe a data.');
  });

  it('RF23: escolher de novo o mesmo dia também fecha o calendário', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DateField id="d" label="Data" value="2030-01-07" onChange={onChange} />);

    await user.click(screen.getByLabelText('Data'));
    await user.click(screen.getByRole('button', { name: /(^|\D)7 de janeiro de 2030/ }));

    expect(onChange).toHaveBeenCalledWith('2030-01-07');
    expect(
      screen.queryByRole('button', { name: /próximo mês|next month/i }),
    ).not.toBeInTheDocument();
  });
});
