import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Field } from '@/components/shared/Field';
import type { BookingValues } from '../schemas';

interface Props {
  daily: boolean;
  equipment: boolean;
  register: UseFormRegister<BookingValues>;
  errors: FieldErrors<BookingValues>;
}

/** RF23: por dia, primeiro e último dia; por horário, data, início e fim. */
export function PeriodFields({ daily, equipment, register, errors }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Field
        id="startDate"
        label={daily ? 'Primeiro dia' : 'Data'}
        type="date"
        error={errors.startDate?.message}
        {...register('startDate')}
      />
      {daily ? (
        <Field
          id="endDate"
          label="Último dia"
          type="date"
          error={errors.endDate?.message}
          {...register('endDate')}
        />
      ) : (
        <>
          <Field
            id="startTime"
            label="Início"
            type="time"
            error={errors.startTime?.message}
            {...register('startTime')}
          />
          <Field
            id="endTime"
            label="Fim"
            type="time"
            error={errors.endTime?.message}
            {...register('endTime')}
          />
        </>
      )}
      {equipment && (
        <Field
          id="quantity"
          label="Unidades"
          inputMode="numeric"
          error={errors.quantity?.message}
          {...register('quantity')}
        />
      )}
    </div>
  );
}
