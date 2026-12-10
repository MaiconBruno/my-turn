import { BusinessRuleError } from '../../common/errors/business-rule.error';
import { categoryColumns } from './category-fields';

const base = { name: 'Mesa' };
const invalidFields = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return (error as BusinessRuleError).details;
  }
  return undefined;
};

describe('categoryColumns: tipo de espaço (ADR 0016)', () => {
  it('RF31: a sala é de reunião quando tem mais de um lugar, e individual quando tem um', () => {
    expect(categoryColumns('room', { ...base, location: 'A', capacity: 6 })).toMatchObject({
      layout: 'meeting',
      occupancyMode: 'exclusive',
    });
    expect(categoryColumns('room', { ...base, location: 'A', capacity: 1 })).toMatchObject({
      layout: 'single',
      occupancyMode: 'exclusive',
    });
  });

  it('RF87: a estação é individual por padrão, sem total de lugares', () => {
    expect(categoryColumns('workstation', { ...base, location: 'A' })).toMatchObject({
      layout: 'single',
      occupancyMode: 'exclusive',
      capacity: null,
    });
    expect(
      invalidFields(() => categoryColumns('workstation', { ...base, location: 'A', capacity: 4 })),
    ).toEqual({ fields: ['capacity'] });
  });

  it('RF87: a mesa compartilhada tem total de lugares e divide o horário', () => {
    expect(
      categoryColumns('workstation', {
        ...base,
        location: 'A',
        layout: 'shared_table',
        capacity: 4,
      }),
    ).toMatchObject({ layout: 'shared_table', occupancyMode: 'shared_seats', capacity: 4 });
  });

  it('RF87: mesa compartilhada sem total de lugares, ou com menos de 2, é recusada', () => {
    const table = { ...base, location: 'A', layout: 'shared_table' } as const;

    expect(invalidFields(() => categoryColumns('workstation', table))).toEqual({
      fields: ['capacity'],
    });
    expect(invalidFields(() => categoryColumns('workstation', { ...table, capacity: 1 }))).toEqual({
      fields: ['capacity'],
    });
  });

  it('RF16: o tipo de espaço pedido precisa combinar com a categoria', () => {
    const room = { ...base, location: 'A', capacity: 4 };

    expect(
      invalidFields(() => categoryColumns('room', { ...room, layout: 'shared_table' })),
    ).toEqual({ fields: ['layout'] });
    expect(invalidFields(() => categoryColumns('room', { ...room, layout: 'single' }))).toEqual({
      fields: ['layout'],
    });
    expect(
      invalidFields(() =>
        categoryColumns('equipment', { ...base, quantity: 2, layout: 'shared_table' }),
      ),
    ).toEqual({ fields: ['layout'] });
    expect(
      invalidFields(() =>
        categoryColumns('workstation', { ...base, location: 'A', layout: 'meeting' }),
      ),
    ).toEqual({ fields: ['layout'] });
  });

  it('RF87: na edição, o tipo de espaço da estação não muda', () => {
    const table = { ...base, location: 'A', capacity: 6 };

    expect(categoryColumns('workstation', table, { layout: 'shared_table' })).toMatchObject({
      layout: 'shared_table',
      occupancyMode: 'shared_seats',
      capacity: 6,
    });
    expect(
      invalidFields(() =>
        categoryColumns('workstation', { ...table, layout: 'single' }, { layout: 'shared_table' }),
      ),
    ).toEqual({ fields: ['layout'] });
    expect(
      invalidFields(() =>
        categoryColumns(
          'workstation',
          { ...base, location: 'A', layout: 'shared_table' },
          { layout: 'single' },
        ),
      ),
    ).toEqual({ fields: ['layout'] });
  });
});
