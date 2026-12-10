import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TeamArt } from './TeamArt';

describe('desenho da equipe', () => {
  it('RF16: é um SVG decorativo com o tamanho pedido', () => {
    const { container } = render(<TeamArt className="size-10" />);
    const art = container.querySelector('svg');

    expect(art).toHaveAttribute('aria-hidden', 'true');
    expect(art).toHaveClass('size-10');
  });
});
