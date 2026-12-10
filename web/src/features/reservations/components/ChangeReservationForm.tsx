import { zodResolver } from '@hookform/resolvers/zod';
import type { UseMutationResult } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { CategoryIcon } from '@/features/resources/components/CategoryIcon';
import { resourceDetails } from '@/features/resources/details';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import type { Resource } from '@/features/resources/types';
import { bookingSchema, bookingValues, toPeriod, type BookingValues } from '../schemas';
import type { Reservation, ReservationChange } from '../types';
import { PeriodFields } from './PeriodFields';

interface Props {
  reservation: Reservation;
  /** Dados do recurso reservado para o cartão; sem eles, o cartão mostra só o nome. */
  resource?: Resource;
  change: UseMutationResult<unknown, Error, ReservationChange>;
}

/** UC17: só o período muda; recurso e unidades ficam como na reserva. */
export function ChangeReservationForm({ reservation, resource, change }: Props) {
  const daily = reservation.resource.bookingMode === 'daily';
  const { register, control, handleSubmit, formState } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema(daily, false)),
    defaultValues: bookingValues(undefined, reservation),
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) =>
        void handleSubmit((values) => {
          change.mutate({
            version: reservation.version,
            resourceId: reservation.resource.id,
            ...toPeriod(values, daily),
            quantity: reservation.quantity ?? undefined,
          });
        })(event)
      }
    >
      <div className="flex items-center gap-3 rounded-md border border-primary bg-primary/10 p-3 sm:max-w-sm">
        <CategoryIcon category={reservation.resource.category} />
        <span className="flex min-w-0 flex-col text-sm">
          <strong>{reservation.resource.name}</strong>
          <span className="text-xs text-muted-foreground">
            {resource ? resourceDetails(resource) : CATEGORY_LABELS[reservation.resource.category]}
          </span>
        </span>
      </div>
      <PeriodFields
        daily={daily}
        equipment={false}
        register={register}
        control={control}
        errors={formState.errors}
      />
      <Button type="submit" className="self-start" disabled={change.isPending}>
        Salvar alteração
      </Button>
    </form>
  );
}
