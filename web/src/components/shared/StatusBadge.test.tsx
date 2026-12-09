import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from './StatusBadge';

describe('selo de estado da reserva (StatusBadge)', () => {
  it.each([
    ['pending', 'Aguardando aprovação', 'bg-status-pending'],
    ['confirmed', 'Confirmada', 'bg-status-confirmed'],
    ['refused', 'Recusada', 'bg-status-refused'],
    ['cancelled', 'Cancelada', 'bg-status-cancelled'],
    // A API escreve `canceled` com um L só.
    ['canceled', 'Cancelada', 'bg-status-cancelled'],
  ])('RF22: o estado %s aparece como "%s" com a cor do token', (status, label, color) => {
    render(<StatusBadge status={status} />);

    const badge = screen.getByText(label);
    expect(badge).toHaveClass(color);
  });

  it('RNF14: estado desconhecido aparece neutro, com texto em português', () => {
    render(<StatusBadge status="em_outro_estado" />);

    const badge = screen.getByText('Status desconhecido');
    expect(badge).toHaveClass('bg-muted');
    expect(badge).not.toHaveClass('bg-status-pending');
  });

  it.each(['constructor', 'toString', '__proto__'])(
    'RNF14: o texto "%s", que existe em Object.prototype, aparece como desconhecido',
    (status) => {
      render(<StatusBadge status={status} />);

      expect(screen.getByText('Status desconhecido')).toHaveClass('bg-muted');
    },
  );
});
