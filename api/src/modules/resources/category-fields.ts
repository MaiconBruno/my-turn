import type { BookingMode, OccupancyMode, ResourceCategory, ResourceLayout } from '@prisma/client';
import { BusinessRuleError } from '../../common/errors/business-rule.error';
import type { ResourceFieldsDto } from './dto/resources.dto';

type Field = 'location' | 'capacity' | 'plate' | 'model' | 'quantity' | 'bookingMode' | 'layout';

/** RF16: o que cada categoria tem; tudo é obrigatório, menos o modo do equipamento (RF17). */
const FIELDS: Record<ResourceCategory, Field[]> = {
  room: ['location', 'capacity'],
  workstation: ['location'],
  vehicle: ['plate', 'model', 'capacity'],
  equipment: ['quantity', 'bookingMode'],
};

const ALL: Field[] = [
  'location',
  'capacity',
  'plate',
  'model',
  'quantity',
  'bookingMode',
  'layout',
];

/**
 * ADR 0016: o tipo de espaço. A sala é individual ou de reunião conforme a capacidade (RF31); a
 * estação é individual ou mesa compartilhada, escolhida na criação e fixa depois, porque trocar
 * com reservas feitas mudaria o modo de ocupação delas. Veículo e equipamento são `single`.
 */
function layoutOf(
  category: ResourceCategory,
  input: ResourceFieldsDto,
  current?: { layout: ResourceLayout },
): ResourceLayout {
  if (category === 'room') return (input.capacity ?? 1) > 1 ? 'meeting' : 'single';
  if (category === 'workstation') {
    return (current?.layout ?? input.layout) === 'shared_table' ? 'shared_table' : 'single';
  }
  return 'single';
}

const occupancyOf = (layout: ResourceLayout): OccupancyMode =>
  layout === 'shared_table' ? 'shared_seats' : 'exclusive';

/**
 * Colunas a gravar. Modelo de reserva e duração máxima saem da categoria (casos de uso 3.5). Na
 * edição, `current` traz o recurso gravado: o tipo de espaço da estação não muda.
 */
export function categoryColumns(
  category: ResourceCategory,
  input: ResourceFieldsDto,
  current?: { layout: ResourceLayout },
) {
  const layout = layoutOf(category, input, current);
  // A mesa compartilhada tem total de lugares (`capacity`), que a estação individual não tem.
  const allowed: Field[] =
    layout === 'shared_table' ? [...FIELDS[category], 'capacity'] : FIELDS[category];
  const filled = (field: Field) => input[field] !== undefined && input[field] !== '';
  const wrong = ALL.filter((field) => {
    // `layout` nunca é obrigatório: omitido, vale o que a categoria decide.
    if (field === 'layout') return filled(field) && input.layout !== layout;
    return allowed.includes(field) ? field !== 'bookingMode' && !filled(field) : filled(field);
  });
  if (layout === 'shared_table' && (input.capacity ?? 0) < 2 && !wrong.includes('capacity')) {
    wrong.push('capacity');
  }
  if (wrong.length > 0) {
    throw new BusinessRuleError('INVALID_CATEGORY_FIELDS', { fields: wrong });
  }

  const bookingMode: BookingMode =
    category === 'vehicle' ? 'daily' : (input.bookingMode ?? 'hourly');
  const hourly = { room: 3, workstation: 8, vehicle: null, equipment: 8 }[category];
  return {
    name: input.name,
    layout,
    occupancyMode: occupancyOf(layout),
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
