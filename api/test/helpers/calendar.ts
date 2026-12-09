import type { TestApp } from './app';

/** Funcionamento e regras por categoria iguais aos do seed: segunda a sexta, 8h às 18h. */
export async function seedCalendar(app: TestApp): Promise<void> {
  const time = (value: string) => new Date(`1970-01-01T${value}:00Z`);
  await app.db.prisma.businessHours.createMany({
    data: [1, 2, 3, 4, 5].map((weekday) => ({
      weekday,
      opensAt: time('08:00'),
      closesAt: time('18:00'),
    })),
  });
  await app.db.prisma.categoryRules.createMany({
    data: [
      { category: 'room', maxAdvanceDays: 30, maxActiveReservations: 5 },
      { category: 'workstation', maxAdvanceDays: 14, maxActiveReservations: 3 },
      { category: 'equipment', maxAdvanceDays: 30, maxActiveReservations: 5 },
      { category: 'vehicle', maxAdvanceDays: 90, maxActiveReservations: 1 },
    ],
  });
}
