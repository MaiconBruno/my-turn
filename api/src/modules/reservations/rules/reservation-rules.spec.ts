import {
  assertParticipantRules,
  assertPeriodRules,
  type BookableResource,
  isExclusive,
  isLastHour,
  peakUnits,
  requiresApproval,
  resolvePeriod,
  resolveQuantity,
  assertApprovalWindow,
} from './reservation-rules';

const room: BookableResource = {
  category: 'room',
  capacity: 3,
  quantity: null,
  bookingMode: 'hourly',
  maxHours: 3,
};
const vehicle: BookableResource = {
  category: 'vehicle',
  capacity: 5,
  quantity: null,
  bookingMode: 'daily',
  maxHours: null,
};
const equipment: BookableResource = { ...room, category: 'equipment', capacity: null, quantity: 4 };
/** Segunda a sexta, das 8h às 18h. */
const hours = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '18:00' }));
// Terça-feira, 8 de dezembro de 2026, 09:00 em Brasília.
const now = new Date('2026-12-08T09:00:00-03:00');
const at = (value: string) => new Date(`${value}:00-03:00`);
const period = (start: string, end: string) => ({ startAt: at(start), endAt: at(end) });
const code = (run: () => unknown) => {
  try {
    run();
  } catch (error) {
    return (error as { code: string }).code;
  }
  return 'ok';
};

describe('regras de reserva', () => {
  it('RF28: só sala coletiva e veículo exigem aprovação', () => {
    expect(requiresApproval(room)).toBe(true);
    expect(requiresApproval(vehicle)).toBe(true);
    expect(requiresApproval({ ...room, capacity: 1 })).toBe(false);
    expect(requiresApproval({ ...room, capacity: null })).toBe(false);
    expect(requiresApproval(equipment)).toBe(false);
    expect(isExclusive({ category: 'room', occupancyMode: 'exclusive' })).toBe(true);
    expect(isExclusive({ category: 'equipment', occupancyMode: 'exclusive' })).toBe(false);
    // RF87: a mesa compartilhada soma lugares e fica fora da restrição de exclusão.
    expect(isExclusive({ category: 'workstation', occupancyMode: 'shared_seats' })).toBe(false);
  });

  it('RF35: a última hora começa quando falta menos de 1 hora', () => {
    expect(isLastHour(at('2026-12-08T10:00'), now)).toBe(false);
    expect(isLastHour(at('2026-12-08T09:59'), now)).toBe(true);
  });

  it('RNF19: reserva por dia vai da meia-noite à meia-noite de Brasília', () => {
    expect(resolvePeriod('daily', { startDate: '2026-12-09', endDate: '2026-12-10' }, now)).toEqual(
      period('2026-12-09T00:00', '2026-12-11T00:00'),
    );
    expect(
      resolvePeriod(
        'hourly',
        { startAt: '2026-12-08T13:00:00.000Z', endAt: '2026-12-08T14:00:00.000Z' },
        now,
      ),
    ).toEqual(period('2026-12-08T10:00', '2026-12-08T11:00'));
  });

  it.each([
    ['sem período', 'hourly' as const, {}],
    ['sem datas na reserva por dia', 'daily' as const, { startDate: '2026-12-09' }],
    ['fim antes do início', 'daily' as const, { startDate: '2026-12-10', endDate: '2026-12-09' }],
    ['dia que já passou', 'daily' as const, { startDate: '2026-12-07', endDate: '2026-12-09' }],
    [
      'horário que já passou',
      'hourly' as const,
      { startAt: '2026-12-08T11:00:00.000Z', endAt: '2026-12-08T13:00:00.000Z' },
    ],
  ])('UC14: recusa %s', (_title, mode, input) => {
    expect(code(() => resolvePeriod(mode, input, now))).toBe('VALIDATION_ERROR');
  });

  it('RF25: valida funcionamento, antecedência e duração máxima', () => {
    const check = (start: string, end: string, advance = 30) =>
      code(() => {
        assertPeriodRules(room, period(start, end), hours, advance, now);
      });
    expect(check('2026-12-09T08:00', '2026-12-09T11:00')).toBe('ok');
    expect(check('2026-12-09T07:00', '2026-12-09T08:00')).toBe('OUTSIDE_BUSINESS_HOURS');
    expect(check('2026-12-09T08:00', '2026-12-09T12:00')).toBe('MAX_DURATION_EXCEEDED');
    expect(check('2026-12-10T08:00', '2026-12-10T09:00', 1)).toBe('ADVANCE_LIMIT_EXCEEDED');
  });

  it('RF72: veículo só precisa começar e terminar em dia de funcionamento', () => {
    const check = (start: string, end: string) =>
      code(() => {
        assertPeriodRules(vehicle, period(start, end), hours, 90, now);
      });
    // De sexta a segunda, atravessando o fim de semana.
    expect(check('2026-12-11T00:00', '2026-12-15T00:00')).toBe('ok');
    expect(check('2026-12-11T00:00', '2026-12-13T00:00')).toBe('OUTSIDE_BUSINESS_HOURS');
  });

  it('RF31 e RF32: participantes só em sala coletiva, dentro da capacidade', () => {
    expect(
      code(() => {
        assertParticipantRules(equipment, 0);
      }),
    ).toBe('ok');
    expect(
      code(() => {
        assertParticipantRules(room, 2);
      }),
    ).toBe('ok');
    expect(
      code(() => {
        assertParticipantRules(room, 3);
      }),
    ).toBe('CAPACITY_EXCEEDED');
    expect(
      code(() => {
        assertParticipantRules(vehicle, 1);
      }),
    ).toBe('PARTICIPANT_NOT_ALLOWED');
  });

  it('RF27: só equipamento tem quantidade', () => {
    expect(resolveQuantity(equipment)).toBe(1);
    expect(resolveQuantity(equipment, 3)).toBe(3);
    expect(resolveQuantity(room, 3)).toBeNull();
  });

  it('RF27: conta o pico de unidades em uso, não a soma do período', () => {
    const unit = (start: string, end: string, quantity: number) => ({
      ...period(start, end),
      quantity,
    });
    const wanted = period('2026-12-09T08:00', '2026-12-09T12:00');
    expect(peakUnits([], wanted)).toBe(0);
    expect(
      peakUnits(
        [
          unit('2026-12-09T08:00', '2026-12-09T09:00', 2),
          unit('2026-12-09T09:00', '2026-12-09T10:00', 3),
          unit('2026-12-09T07:00', '2026-12-09T08:30', 1),
        ],
        wanted,
      ),
    ).toBe(3);
  });
});

describe('RF85: prazos de quem reserva', () => {
  const now = new Date('2030-01-07T12:00:00Z');

  it('recusa pedido de aprovação na última hora, mas não reserva já confirmada', () => {
    const soon = new Date('2030-01-07T12:30:00Z');
    expect(() => {
      assertApprovalWindow('pending', soon, now);
    }).toThrow('prazo de aprovação');
    expect(() => {
      assertApprovalWindow('confirmed', soon, now);
    }).not.toThrow();
    const later = new Date('2030-01-07T14:00:00Z');
    expect(() => {
      assertApprovalWindow('pending', later, now);
    }).not.toThrow();
  });

  it('reserva por dia não começa hoje', () => {
    const today = { startDate: '2030-01-07', endDate: '2030-01-07' };
    expect(() => resolvePeriod('daily', today, now)).toThrow('a partir de amanhã');
  });
});
