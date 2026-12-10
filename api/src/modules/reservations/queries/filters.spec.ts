import { reservationFilters } from './filters';

describe('filtros de reserva', () => {
  it('RF90: sem filtro, nenhuma condição', () => {
    expect(reservationFilters({})).toEqual([]);
    expect(reservationFilters({ status: [] })).toEqual([]);
  });

  it('RF90: o período inclui o último dia inteiro, em Brasília', () => {
    expect(reservationFilters({ from: '2027-01-04', to: '2027-01-04' })).toEqual([
      { endAt: { gt: new Date('2027-01-04T03:00:00Z') } },
      { startAt: { lt: new Date('2027-01-05T03:00:00Z') } },
    ]);
  });

  it('RF90: situação, categoria e recurso', () => {
    expect(reservationFilters({ status: ['pending'], category: 'room', resourceId: 'r1' })).toEqual(
      [
        { statusControl: { status: { in: ['pending'] } } },
        { resource: { category: 'room' } },
        { resourceId: 'r1' },
      ],
    );
  });
});
