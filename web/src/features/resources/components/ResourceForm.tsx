import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Field } from '@/components/shared/Field';
import { SelectField } from '@/components/shared/SelectField';
import { Textarea } from '@/components/shared/Textarea';
import { Button } from '@/components/ui/button';
import {
  CATEGORY_LABELS,
  fieldsOf,
  resourceSchema,
  STATION_LABELS,
  toValues,
  type ResourceValues,
} from '../schemas';
import type { Resource } from '../types';
import { CategoryIcon } from './CategoryIcon';

const LABELS = {
  location: 'Localização',
  capacity: 'Capacidade',
  plate: 'Placa',
  model: 'Modelo',
  quantity: 'Quantidade de unidades',
};

interface Props {
  resource?: Resource;
  pending: boolean;
  onSubmit: (values: ResourceValues, reset: () => void) => void;
  onCancel?: () => void;
  onChange?: () => void;
}

/** Cadastro e edição: os campos mudam com a categoria (RF16, RF17). */
export function ResourceForm({ resource, pending, onSubmit, onCancel, onChange }: Props) {
  const { register, handleSubmit, reset, control, formState } = useForm<ResourceValues>({
    resolver: zodResolver(resourceSchema),
    defaultValues: toValues(resource),
  });
  const category = useWatch({ control, name: 'category' });
  const layout = useWatch({ control, name: 'layout' });

  return (
    <form
      noValidate
      onChange={onChange}
      className="flex flex-col gap-4 md:flex-row md:items-start"
      onSubmit={(event) =>
        void handleSubmit((values) => {
          onSubmit(values, () => {
            reset();
          });
        })(event)
      }
    >
      <div className="flex flex-col items-center gap-2 rounded-md bg-muted p-4 md:w-44">
        <CategoryIcon category={category} large />
        <span className="text-center text-sm font-medium">{CATEGORY_LABELS[category]}</span>
      </div>
      <div className="grid min-w-0 flex-1 items-start gap-x-3 gap-y-7.5 sm:grid-cols-2">
        <SelectField
          id="category"
          label="Categoria"
          // A categoria não muda depois do cadastro.
          disabled={resource !== undefined}
          options={Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }))}
          {...register('category')}
        />
        <Field
          id="name"
          label="Nome"
          error={formState.errors.name?.message}
          {...register('name')}
        />
        <div className="sm:col-span-2">
          <Textarea
            id="description"
            label="Descrição (opcional)"
            error={formState.errors.description?.message}
            {...register('description')}
          />
        </div>
        {category === 'workstation' && (
          <SelectField
            id="layout"
            label="Tipo de estação"
            // RF87: como a categoria, não muda depois do cadastro.
            disabled={resource !== undefined}
            options={Object.entries(STATION_LABELS).map(([value, label]) => ({ value, label }))}
            {...register('layout')}
          />
        )}
        {fieldsOf(category, layout).map((field) =>
          field === 'bookingMode' ? (
            <SelectField
              key={field}
              id={field}
              label="Modo de reserva"
              options={[
                { value: 'hourly', label: 'Por horário (até 8 horas)' },
                { value: 'daily', label: 'Por dia' },
              ]}
              {...register(field)}
            />
          ) : (
            <Field
              key={field}
              id={field}
              label={field === 'capacity' && category === 'workstation' ? 'Lugares' : LABELS[field]}
              inputMode={field === 'capacity' || field === 'quantity' ? 'numeric' : undefined}
              error={formState.errors[field]?.message}
              {...register(field)}
            />
          ),
        )}
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" disabled={pending}>
            {resource ? 'Salvar alterações' : 'Cadastrar recurso'}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar edição
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
