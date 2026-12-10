import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

describe('ErrorBoundary', () => {
  it('RNF16: troca o bloco que quebrou pela mensagem e deixa tentar de novo', async () => {
    // O React registra no console a falha que o teste provoca de propósito.
    const silence = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let broken = true;
    function Block() {
      if (broken) throw new Error('detalhe técnico');
      return <p>conteúdo</p>;
    }
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <Block />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível concluir a operação.');
    expect(screen.queryByText('detalhe técnico')).not.toBeInTheDocument();
    broken = false;
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(screen.getByText('conteúdo')).toBeInTheDocument();
    silence.mockRestore();
  });
});
