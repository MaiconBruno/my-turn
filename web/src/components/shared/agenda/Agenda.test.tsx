import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Agenda } from './Agenda';
import { entriesOn, freeUnits, hoursOn, minutesOn, placeOn } from './occupation';
import { daysOf, step, titleOf } from './range';
import type { AgendaEntry, AgendaViewMode } from './types';

const entry = (startAt: string, endAt: string, quantity: number | null = null): AgendaEntry => ({
  startAt,
  endAt,
  quantity,
  reservation: null,
});
// 04/01/2027 é uma segunda-feira.
const morning = entry('2027-01-04T09:00:00-03:00', '2027-01-04T10:00:00-03:00', 2);
const overlap = entry('2027-01-04T09:30:00-03:00', '2027-01-04T11:00:00-03:00', 1);
const trip = entry('2027-01-05T00:00:00-03:00', '2027-01-08T00:00:00-03:00');
const hours = [{ weekday: 1, opensAt: '08:00', closesAt: '18:00' }];

const show = (view: AgendaViewMode, entries: AgendaEntry[], units?: number) => {
  const onChange = vi.fn();
  render(
    <Agenda
      view={view}
      date="2027-01-04"
      entries={entries}
      businessHours={hours}
      units={units}
      onChange={onChange}
      renderEntry={() => 'Ocupado'}
    />,
  );
  return { onChange, user: userEvent.setup() };
};

describe('calendário próprio (ADR 0011)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('RF22: monta os dias de cada visão', () => {
    expect(daysOf('day', '2027-01-04')).toEqual(['2027-01-04']);
    expect(daysOf('week', '2027-01-06')).toHaveLength(7);
    expect(daysOf('week', '2027-01-06')[0]).toBe('2027-01-03');
    const month = daysOf('month', '2027-01-20');
    expect([month[0], month.at(-1), month.length]).toEqual(['2026-12-27', '2027-02-06', 42]);
    expect(step('day', '2027-01-01', -1)).toBe('2026-12-31');
    expect(step('week', '2027-01-04', 1)).toBe('2027-01-11');
    expect(step('month', '2027-01-31', 1)).toBe('2027-02-01');
    expect(titleOf('month', '2027-01-04')).toBe('jan. de 2027');
    expect(titleOf('day', '2027-01-04')).toBe('seg., 04 de jan. de 2027');
  });

  it('RF22, RF27: recorta o dia e conta as unidades livres no pico', () => {
    expect(entriesOn([morning, trip], '2027-01-04')).toEqual([morning]);
    expect(hoursOn(morning, '2027-01-04')).toBe('09:00–10:00');
    expect(hoursOn(trip, '2027-01-06')).toBe('Dia inteiro');
    const night = entry('2027-01-04T22:00:00-03:00', '2027-01-05T02:00:00-03:00');
    expect(hoursOn(night, '2027-01-04')).toBe('22:00–24:00');
    expect(hoursOn(night, '2027-01-05')).toBe('00:00–02:00');
    expect(freeUnits([morning, overlap], 5)).toBe(2);
    expect(freeUnits([], 5)).toBe(5);
    expect(freeUnits([morning, entry(morning.startAt, morning.endAt)], 2)).toBe(0);
  });

  it('RF22: a semana mostra funcionamento, ocupação e leva ao dia', async () => {
    const { onChange, user } = show('week', [morning, overlap], 5);
    const monday = screen.getByRole('listitem', { name: /04\/01/ });

    expect(within(monday).getByText('08:00–18:00')).toBeInTheDocument();
    expect(within(monday).getByText('2 de 5 livres')).toBeInTheDocument();
    expect(within(monday).getAllByText('Ocupado')).toHaveLength(2);
    expect(screen.getAllByText('Fechado')).toHaveLength(6);

    await user.click(screen.getByRole('button', { name: /Ver o dia .*04\/01/ }));
    await user.click(screen.getByRole('button', { name: 'Período anterior' }));
    await user.click(screen.getByRole('button', { name: 'Próximo período' }));
    await user.click(screen.getByRole('button', { name: 'Mês' }));
    await user.click(screen.getByRole('button', { name: 'Hoje' }));

    expect(onChange.mock.calls.slice(0, 4)).toEqual([
      ['day', '2027-01-04'],
      ['week', '2026-12-28'],
      ['week', '2027-01-11'],
      ['month', '2027-01-04'],
    ]);
    expect(onChange).toHaveBeenCalledTimes(5);
  });

  it('RF22: o dia sem reservas diz que está vazio', () => {
    show('day', []);
    expect(screen.getByText('Nenhuma reserva neste dia.')).toBeInTheDocument();
  });

  it('RF22: o mês marca os dias com reserva', () => {
    show('month', [trip]);
    expect(screen.getAllByText('Dia inteiro')).toHaveLength(3);
  });

  it('RF22: o mês lista todo dia aberto sem reserva como "Livre", sem esconder nenhum', () => {
    show('month', [morning]);
    const monday = screen.getByRole('listitem', { name: /04\/01/ });

    // Segundas-feiras do mês exibido: 28/12, 04/01, 11/01, 18/01, 25/01 e 01/02. Só a do dia
    // 04/01 tem reserva; os dias fechados mostram "Fechado", não "Livre".
    expect(screen.getAllByText('Livre')).toHaveLength(5);
    expect(within(monday).queryByText('Livre')).not.toBeInTheDocument();
    expect(within(monday).getByText('Ocupado')).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: /05\/01/ })).not.toHaveTextContent('Livre');
  });

  it('RF22: só o dia de hoje é marcado como data atual', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-04T15:00:00-03:00'));
    show('week', []);

    expect(screen.getByRole('listitem', { name: /04\/01/ })).toHaveAttribute(
      'aria-current',
      'date',
    );
    expect(document.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
  });

  it('RF22: "Hoje" fica sempre visível e só desliga quando o período já inclui hoje', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-06T15:00:00-03:00'));
    show('week', []);
    expect(screen.getByRole('button', { name: 'Hoje' })).toBeDisabled();
  });

  it('RF22: no mês e no dia, "Hoje" liga fora do período atual e desliga dentro dele', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-20T15:00:00-03:00'));
    const { unmount } = render(
      <Agenda
        view="month"
        date="2027-01-04"
        entries={[]}
        businessHours={hours}
        onChange={vi.fn()}
        renderEntry={() => ''}
      />,
    );
    expect(screen.getByRole('button', { name: 'Hoje' })).toBeDisabled();
    unmount();
    show('day', []);
    expect(screen.getByRole('button', { name: 'Hoje' })).toBeEnabled();
  });

  it('RF22: o dia de hoje ganha anel, sem fundo laranja', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-04T15:00:00-03:00'));
    show('week', [morning]);
    expect(screen.getByRole('listitem', { name: /04\/01/ })).toHaveClass('ring-primary');
  });

  it('RF22: ocupações sobrepostas dividem a largura em colunas e não esticam o dia', () => {
    const placed = placeOn(
      [morning, overlap, entry('2027-01-04T14:00:00-03:00', '2027-01-04T15:00:00-03:00')],
      '2027-01-04',
    );
    expect(placed.map(({ lane, lanes }) => [lane, lanes])).toEqual([
      [0, 2],
      [1, 2],
      [0, 1],
    ]);
    expect(minutesOn(trip, '2027-01-06')).toEqual({ from: 0, to: 1440 });
    expect(minutesOn(morning, '2027-01-04')).toEqual({ from: 540, to: 600 });

    show('week', [morning, overlap]);
    const [first, second] = within(screen.getByRole('listitem', { name: /04\/01/ })).getAllByText(
      'Ocupado',
    );
    const box = (node: HTMLElement | undefined) => node?.closest('li') as HTMLElement;
    expect(box(first).style.width).toBe('calc(50% - 2px)');
    expect(box(second).style.left).toBe('50%');
  });

  it('RF22: a semana vira grade de horas, com reserva de dia inteiro e hora fora do funcionamento', () => {
    show('week', [trip, entry('2027-01-04T06:00:00-03:00', '2027-01-04T07:30:00-03:00')]);
    expect(screen.getByText('06:00')).toBeInTheDocument();
    expect(screen.getAllByText('Dia inteiro')).toHaveLength(3);
  });

  it('RF22: o dia usa a mesma grade e usa o horário padrão se nada abre', () => {
    render(
      <Agenda
        view="day"
        date="2027-01-05"
        entries={[]}
        businessHours={[]}
        onChange={vi.fn()}
        renderEntry={() => ''}
      />,
    );
    expect(screen.getByText('08:00')).toBeInTheDocument();
    expect(screen.getByText('Fechado')).toBeInTheDocument();
    show('day', [morning], 3);
    expect(screen.getByText('1 de 3 livres')).toBeInTheDocument();
  });

  it('RF22: o mês mostra só dois chips por dia e "+N mais" leva ao dia', async () => {
    const third = entry('2027-01-04T12:00:00-03:00', '2027-01-04T13:00:00-03:00');
    const fourth = entry('2027-01-04T14:00:00-03:00', '2027-01-04T15:00:00-03:00');
    const { onChange, user } = show('month', [morning, overlap, third, fourth]);
    const monday = screen.getByRole('listitem', { name: /04\/01/ });

    expect(within(monday).getAllByText('Ocupado')).toHaveLength(2);
    await user.click(within(monday).getByRole('button', { name: /Ver as 4 reservas/ }));
    expect(onChange).toHaveBeenCalledWith('day', '2027-01-04');
  });

  it('RF22: no mês, um dia com 2 reservas não mostra "+N mais"', () => {
    show('month', [morning, overlap], 5);
    expect(screen.queryByText(/\+\d+ mais/)).not.toBeInTheDocument();
    expect(screen.getByText('2 de 5 livres')).toBeInTheDocument();
  });

  it('RNF14: no celular o período ocupa a linha de cima, entre as setas, e Hoje e a visão descem', () => {
    show('week', []);
    const title = screen.getByRole('heading', { level: 2 });
    const bar = title.parentElement as HTMLElement;

    // jsdom não avalia media query: confere as classes que fazem a quebra de linha.
    expect(bar).toHaveClass('w-full', 'sm:w-auto');
    // 14px no celular (text-sm), 16px a partir de sm.
    expect(title).toHaveClass('text-sm', 'sm:text-base');
    expect(within(bar).getByRole('button', { name: 'Período anterior' })).toBeInTheDocument();
    expect(within(bar).getByRole('button', { name: 'Próximo período' })).toBeInTheDocument();
    expect(within(bar).queryByRole('button', { name: 'Hoje' })).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Visão' })).not.toBe(bar);
  });
});
