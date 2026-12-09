import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { useAction } from '@/lib/use-action';
import { updateReservation } from '../api';
import { RESERVATION_WRITES } from '../queries';
import { bookingSchema, bookingValues, toPeriod, type BookingValues } from '../schemas';
import type { Reservation } from '../types';
import { PeriodFields } from './PeriodFields';

interface Props {
  reservation: Reservation;
  resources: Resource[];
}

/** UC17: recurso, período e unidades. Participantes têm bloco próprio (RF74). */
export function ChangeReservationForm({ reservation, resources }: Props) {
  const [resourceId, setResourceId] = useState(reservation.resource.id);
  const resource = resources.find((item) => item.id === resourceId);
  const daily = (resource ?? reservation.resource).bookingMode === 'daily';
  const equipment = (resource ?? reservation.resource).category === 'equipment';
  const collective = resource?.category === 'room' && (resource.capacity ?? 1) > 1;
  const change = useAction(updateReservation(reservation.id), RESERVATION_WRITES);
  const { register, handleSubmit, formState } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema(daily, equipment)),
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
            resourceId,
            ...toPeriod(values, daily),
            quantity: equipment ? Number(values.quantity) : undefined,
            // Fora de sala coletiva não há participantes: a troca de recurso os retira.
            participantIds: resource && !collective ? [] : undefined,
          });
        })(event)
      }
    >
      <SelectField
        id="resource"
        label="Recurso"
        value={resourceId}
        onChange={(event) => {
          setResourceId(event.target.value);
        }}
        options={resources.map((item) => ({ value: item.id, label: item.name }))}
      />
      <PeriodFields
        daily={daily}
        equipment={equipment}
        register={register}
        errors={formState.errors}
      />
      <ErrorAlert errors={[change.error]} />
      {change.isSuccess && <p role="status">Reserva alterada.</p>}
      <Button type="submit" className="self-start" disabled={change.isPending}>
        Salvar alteração
      </Button>
    </form>
  );
}
