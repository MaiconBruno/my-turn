import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Agenda } from './Agenda';
import { entriesOn, freeUnits, hoursOn } from './occupation';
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
  it('RF22: monta os dias de cada visão', () => {
    expect(daysOf('day', '2027-01-04')).toEqual(['2027-01-04']);
    expect(daysOf('week', '2027-01-06')).toHaveLength(7);
    expect(daysOf('week', '2027-01-06')[0]).toBe('2027-01-03');
    const month = daysOf('month', '2027-01-20');
    expect([month[0], month.at(-1), month.length]).toEqual(['2026-12-27', '2027-02-06', 42]);
    expect(step('day', '2027-01-01', -1)).toBe('2026-12-31');
    expect(step('week', '2027-01-04', 1)).toBe('2027-01-11');
    expect(step('month', '2027-01-31', 1)).toBe('2027-02-01');
    expect(titleOf('month', '2027-01-04')).toBe('janeiro de 2027');
    expect(titleOf('day', '2027-01-04')).toContain('04 de janeiro de 2027');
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
});
