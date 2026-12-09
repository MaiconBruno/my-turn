import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { useAction } from '@/lib/use-action';
import { uuid } from '@/lib/uuid';
import { createReservation } from '../api';
import { RESERVATION_WRITES } from '../queries';
import { bookingSchema, bookingValues, toPeriod, type BookingValues } from '../schemas';
import type { Named, NewReservation } from '../types';
import { PeoplePicker } from './PeoplePicker';
import { PeriodFields } from './PeriodFields';

interface Props {
  resource: Resource;
  date?: string;
  /** Gerente e administrador podem reservar em nome de outra pessoa (RF24). */
  onBehalf: boolean;
}

/** UC14, UC15. */
export function NewReservationForm({ resource, date, onBehalf }: Props) {
  const daily = resource.bookingMode === 'daily';
  const equipment = resource.category === 'equipment';
  const places = resource.category === 'room' ? (resource.capacity ?? 1) - 1 : 0;
  const [owner, setOwner] = useState<Named[]>([]);
  const [participants, setParticipants] = useState<Named[]>([]);
  const command = useRef({ content: '', id: '' });
  const navigate = useNavigate();
  const create = useAction(createReservation, RESERVATION_WRITES);
  const { register, control, handleSubmit, formState } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema(daily, equipment)),
    defaultValues: bookingValues(date),
  });

  const submit = (values: BookingValues) => {
    const body: Omit<NewReservation, 'commandId'> = {
      resourceId: resource.id,
      ...toPeriod(values, daily),
      ownerId: owner[0]?.id,
      quantity: equipment ? Number(values.quantity) : undefined,
      participantIds: places > 0 ? participants.map((person) => person.id) : undefined,
    };
    // RNF07: repetir o mesmo pedido reusa a chave; mudar qualquer campo é um pedido novo.
    const content = JSON.stringify(body);
    if (command.current.content !== content) {
      command.current = { content, id: uuid() };
    }
    create.mutate(
      { ...body, commandId: command.current.id },
      {
        onSuccess: ({ id }) => void navigate({ to: '/reservas/$id', params: { id } }),
      },
    );
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => void handleSubmit(submit)(event)}
    >
      <PeriodFields
        daily={daily}
        equipment={equipment}
        register={register}
        control={control}
        errors={formState.errors}
      />
      {onBehalf && (
        <PeoplePicker
          id="owner"
          label="Reservar em nome de (opcional)"
          chosen={owner}
          max={1}
          onChange={setOwner}
        />
      )}
      {places > 0 && (
        <PeoplePicker
          id="participants"
          label="Participantes"
          chosen={participants}
          max={places}
          onChange={setParticipants}
        />
      )}
      <ErrorAlert errors={[create.error]} />
      <Button type="submit" className="self-start" disabled={create.isPending || create.isSuccess}>
        Reservar
      </Button>
    </form>
  );
}
