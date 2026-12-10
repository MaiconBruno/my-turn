import { z } from 'zod';
import type { Category, Resource } from './types';

export const CATEGORY_LABELS: Record<Category, string> = {
  room: 'Sala',
  workstation: 'Estação de trabalho',
  vehicle: 'Veículo',
  equipment: 'Equipamento',
};

/** Categoria vinda da URL; valor inválido vira nenhum. */
export const toCategory = (value: unknown): Category | undefined =>
  Object.hasOwn(CATEGORY_LABELS, String(value)) ? (value as Category) : undefined;

/** RF16: campos que cada categoria pede, na ordem do formulário. */
export const CATEGORY_FIELDS = {
  room: ['location', 'capacity'],
  workstation: ['location'],
  vehicle: ['plate', 'model', 'capacity'],
  equipment: ['quantity', 'bookingMode'],
} as const;

const NUMERIC = ['capacity', 'quantity'];

/** RF87: o tipo da estação, escolhido na criação e fixo depois. */
export type StationLayout = 'single' | 'shared_table';

export const STATION_LABELS: Record<StationLayout, string> = {
  single: 'Individual',
  shared_table: 'Mesa compartilhada',
};

const isTable = (category: Category, layout: StationLayout) =>
  category === 'workstation' && layout === 'shared_table';

/** RF87: a mesa compartilhada é a estação que também pede o total de lugares. */
export const fieldsOf = (category: Category, layout: StationLayout) =>
  isTable(category, layout) ? (['location', 'capacity'] as const) : CATEGORY_FIELDS[category];

export const resourceSchema = z
  .object({
    category: z.enum(['room', 'workstation', 'vehicle', 'equipment']),
    name: z.string().trim().min(1, 'Informe o nome.').max(80, 'Use até 80 caracteres.'),
    description: z.string().max(500, 'Use até 500 caracteres.'),
    location: z.string(),
    capacity: z.string(),
    plate: z.string(),
    model: z.string(),
    quantity: z.string(),
    bookingMode: z.enum(['hourly', 'daily']),
    layout: z.enum(['single', 'shared_table']),
  })
  .superRefine((values, context) => {
    for (const field of fieldsOf(values.category, values.layout)) {
      const value = values[field].trim();
      const valid = NUMERIC.includes(field) ? /^[1-9]\d{0,3}$/.test(value) : value !== '';
      // RF87: a mesa começa em 2 lugares, e a mensagem dela é tratada abaixo.
      const table = field === 'capacity' && isTable(values.category, values.layout);
      if (!valid && !table) {
        const message = NUMERIC.includes(field)
          ? 'Informe um número a partir de 1.'
          : 'Campo obrigatório.';
        context.addIssue({ code: 'custom', path: [field], message });
      }
    }
    const seats = values.capacity.trim();
    if (isTable(values.category, values.layout) && !/^([2-9]|[1-9]\d{1,3})$/.test(seats)) {
      const message = 'Informe um número a partir de 2.';
      context.addIssue({ code: 'custom', path: ['capacity'], message });
    }
  });

export type ResourceValues = z.infer<typeof resourceSchema>;

export const toValues = (resource?: Resource): ResourceValues => ({
  category: resource?.category ?? 'room',
  name: resource?.name ?? '',
  description: resource?.description ?? '',
  location: resource?.location ?? '',
  capacity: String(resource?.capacity ?? ''),
  plate: resource?.plate ?? '',
  model: resource?.model ?? '',
  quantity: String(resource?.quantity ?? ''),
  bookingMode: resource?.bookingMode ?? 'hourly',
  layout: resource?.occupancyMode === 'shared_seats' ? 'shared_table' : 'single',
});

/** Só os campos da categoria vão para a API, com os números convertidos. */
export function toPayload(values: ResourceValues) {
  const { name, description, category } = values;
  const own = fieldsOf(category, values.layout).map((field) => [
    field,
    NUMERIC.includes(field) ? Number(values[field]) : values[field],
  ]);
  return {
    name,
    description,
    ...(Object.fromEntries(own) as Record<string, string | number>),
    ...(isTable(category, values.layout) && { layout: values.layout }),
  };
}
