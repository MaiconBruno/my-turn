import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginShowcase, SHOWCASE_INTERVAL } from './LoginShowcase';

const pressed = () => screen.getByRole('button', { pressed: true });
const advance = (steps = 1) => {
  act(() => {
    vi.advanceTimersByTime(SHOWCASE_INTERVAL * steps);
  });
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('FE-29: apresentação das categorias no login (RNF33)', () => {
  it('RNF33: alterna as categorias sozinha e volta à primeira', () => {
    vi.useFakeTimers();
    render(<LoginShowcase />);
    expect(pressed()).toHaveAccessibleName('Salas');

    advance();
    expect(pressed()).toHaveAccessibleName('Estações de trabalho');
    advance(3);
    expect(pressed()).toHaveAccessibleName('Salas');
  });

  it('RNF33: escolher uma categoria interrompe a troca automática', () => {
    vi.useFakeTimers();
    render(<LoginShowcase />);

    // fireEvent: o userEvent trava com o relógio falso do Vitest.
    fireEvent.click(screen.getByRole('button', { name: 'Veículos' }));
    advance(2);

    expect(pressed()).toHaveAccessibleName('Veículos');
  });

  it('RNF33: com redução de movimento, só troca quando a pessoa escolhe', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const interval = vi.spyOn(globalThis, 'setInterval');
    render(<LoginShowcase />);
    expect(interval).not.toHaveBeenCalledWith(expect.any(Function), SHOWCASE_INTERVAL);

    await userEvent.setup().click(screen.getByRole('button', { name: 'Equipamentos' }));
    expect(pressed()).toHaveAccessibleName('Equipamentos');
    interval.mockRestore();
  });
});
