import {
  useController,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { AgendaRangeCalendar } from '@/components/shared/agenda/AgendaRangeCalendar';
import { AlertText } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { formatLongDay } from '@/lib/date';
import type { BookingValues } from '../schemas';

interface Props {
  daily: boolean;
  equipment: boolean;
  register: UseFormRegister<BookingValues>;
  control: Control<BookingValues>;
  errors: FieldErrors<BookingValues>;
}

/** RF23, RF91: o dia é escolhido no calendário; por horário, com início e fim ao lado. */
export function PeriodFields({ daily, equipment, register, control, errors }: Props) {
  const { field: first } = useController({ control, name: 'startDate' });
  const { field: last } = useController({ control, name: 'endDate' });
  const dayError = errors.startDate?.message ?? errors.endDate?.message;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div
        // O react-hook-form leva o foco para cá quando a data tem erro (RNF32).
        ref={(element) => {
          first.ref(element);
          last.ref(element);
        }}
        tabIndex={-1}
        role="group"
        aria-label={daily ? 'Dias' : 'Data'}
        aria-describedby={dayError ? 'periodo-erro' : undefined}
        className="flex flex-col gap-2"
      >
        <span className="text-sm font-medium">{daily ? 'Dias' : 'Data'}</span>
        {daily ? (
          <AgendaRangeCalendar
            from={first.value || undefined}
            to={last.value || undefined}
            onSelect={(from, to) => {
              first.onChange(from);
              last.onChange(to ?? '');
            }}
          />
        ) : (
          <AgendaCalendar date={first.value} onSelect={first.onChange} />
        )}
        {daily && (
          <p aria-live="polite" className="max-w-64 text-sm text-muted-foreground">
            {last.value
              ? `Primeiro dia: ${formatLongDay(first.value)}. Último dia: ${formatLongDay(last.value)}. Para mudar, clique no novo primeiro dia e depois no último.`
              : 'Escolha o último dia; clique no mesmo para um dia só.'}
          </p>
        )}
        {dayError && (
          <div id="periodo-erro">
            <AlertText>{dayError}</AlertText>
          </div>
        )}
      </div>
      <div className="grid flex-1 content-start gap-7.5 sm:max-w-xs">
        {!daily && (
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
    </div>
  );
}
