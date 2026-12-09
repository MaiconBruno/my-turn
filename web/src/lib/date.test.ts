import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  dateToDay,
  dayToDate,
  isDate,
  toDate,
  toInstant,
  weekdayOf,
} from './date';

describe('datas de Brasília e do calendário (src/lib/date.ts)', () => {
  it('RF22: converte o dia do calendário e volta sem mudar o dia, inclusive na virada de mês', () => {
    for (const day of ['2027-01-01', '2027-02-28', '2028-02-29', '2027-12-31']) {
      expect(dateToDay(dayToDate(day))).toBe(day);
    }
  });

  it('RF22: o dia 31 e o último dia de mês continuam no mesmo dia', () => {
    expect(dateToDay(dayToDate('2027-03-31'))).toBe('2027-03-31');
    expect(dateToDay(dayToDate('2027-04-30'))).toBe('2027-04-30');
  });

  it('RNF19: dia e hora de Brasília, com o instante gravado em UTC pela API', () => {
    expect(toInstant('2027-01-04', '08:00')).toBe('2027-01-04T08:00:00-03:00');
    expect(toDate('2027-01-04T02:30:00Z')).toBe('2027-01-03');
  });

  it('RF22: soma e subtrai dias e meses sem sair do calendário', () => {
    expect(addDays('2027-01-31', 1)).toBe('2027-02-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-01');
  });

  it('RF22: o dia da semana começa em domingo (0)', () => {
    expect(weekdayOf('2027-01-03')).toBe(0);
    expect(weekdayOf('2027-01-04')).toBe(1);
  });

  it('recusa formatos de dia que não existem', () => {
    expect(isDate('2027-02-30')).toBe(false);
    expect(isDate('2027-1-4')).toBe(false);
    expect(isDate('2027-01-04')).toBe(true);
  });
});
