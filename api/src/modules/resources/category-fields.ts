import type { BookingMode, ResourceCategory } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import type { ResourceFieldsDto } from './dto/resources.dto';

type Field = 'location' | 'capacity' | 'plate' | 'model' | 'quantity' | 'bookingMode';

/** RF16: o que cada categoria tem; tudo é obrigatório, menos o modo do equipamento (RF17). */
const FIELDS: Record<ResourceCategory, Field[]> = {
  room: ['location', 'capacity'],
  workstation: ['location'],
  vehicle: ['plate', 'model', 'capacity'],
  equipment: ['quantity', 'bookingMode'],
};

const ALL: Field[] = ['location', 'capacity', 'plate', 'model', 'quantity', 'bookingMode'];

/** Colunas a gravar. Modelo de reserva e duração máxima saem da categoria (casos de uso 3.5). */
export function categoryColumns(category: ResourceCategory, input: ResourceFieldsDto) {
  const allowed = FIELDS[category];
  const filled = (field: Field) => input[field] !== undefined && input[field] !== '';
  const wrong = ALL.filter((field) =>
    allowed.includes(field) ? field !== 'bookingMode' && !filled(field) : filled(field),
  );
  if (wrong.length > 0) {
    throw new BusinessRuleError('INVALID_CATEGORY_FIELDS', { fields: wrong });
  }

  const bookingMode: BookingMode =
    category === 'vehicle' ? 'daily' : (input.bookingMode ?? 'hourly');
  const hourly = { room: 3, workstation: 8, vehicle: null, equipment: 8 }[category];
  return {
    name: input.name,
    description: input.description || null,
    location: input.location || null,
    capacity: input.capacity ?? null,
    plate: input.plate || null,
    model: input.model || null,
    quantity: input.quantity ?? null,
    bookingMode,
    maxHours: bookingMode === 'daily' ? null : hourly,
  };
}
