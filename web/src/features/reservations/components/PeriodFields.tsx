import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { DateField } from '@/components/shared/DateField';
import { Field } from '@/components/shared/Field';
import type { BookingValues } from '../schemas';

interface Props {
  daily: boolean;
  equipment: boolean;
  register: UseFormRegister<BookingValues>;
  control: Control<BookingValues>;
  errors: FieldErrors<BookingValues>;
}

/** RF23: por dia, primeiro e último dia; por horário, data, início e fim. */
export function PeriodFields({ daily, equipment, register, control, errors }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Controller
        control={control}
        name="startDate"
        render={({ field }) => (
          <DateField
            id="startDate"
            label={daily ? 'Primeiro dia' : 'Data'}
            value={field.value}
            onChange={field.onChange}
            buttonRef={field.ref}
            error={errors.startDate?.message}
          />
        )}
      />
      {daily ? (
        <Controller
          control={control}
          name="endDate"
          render={({ field }) => (
            <DateField
              id="endDate"
              label="Último dia"
              value={field.value}
              onChange={field.onChange}
              buttonRef={field.ref}
              error={errors.endDate?.message}
            />
          )}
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
