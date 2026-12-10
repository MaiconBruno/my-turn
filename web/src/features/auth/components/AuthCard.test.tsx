import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthCard } from './AuthCard';

describe('R.6: moldura das telas sem sessão (RNF33)', () => {
  it('RNF33: mostra o nome do sistema, o subtítulo e o conteúdo num cartão bento', () => {
    render(
      <AuthCard title="Entre para reservar.">
        <button type="button">Entrar</button>
      </AuthCard>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Falqon My Turn' })).toBeInTheDocument();
    expect(screen.getByText('Entre para reservar.')).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Entrar' });
    expect(button.closest('[data-slot="bento-card"]')).not.toBeNull();
    expect(button.closest('main')).toHaveClass('bg-canvas');
  });
});
