import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { AgendaRangeCalendar } from '@/components/shared/agenda/AgendaRangeCalendar';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Steps } from '@/components/shared/Steps';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { addDays, formatLongDay, today, toInstant, weekdayOf } from '@/lib/date';
import { messageFor } from '@/lib/errors';
import { useAction } from '@/lib/use-action';
import { createReservation } from '../api';
import { useCommandId } from '../command';
import { periodOf } from '../period';
import { RESERVATION_WRITES, reservationKeys, useAgenda } from '../queries';
import type { Named } from '../types';
import { BOOKING_CALENDAR_CLASS, BookingLayout } from './BookingLayout';
import { PeoplePicker } from './PeoplePicker';
import { PeriodAvailability } from './PeriodAvailability';
import { MapPeriodFields } from './ResourceSpaceMap';

export interface PeriodChoice {
  /** Dia (ou primeiro dia, na reserva por dia). */
  date?: string;
  /** Último dia, só na reserva por dia. */
  until?: string;
  start?: string;
  end?: string;
  quantity?: number;
}

interface Props extends PeriodChoice {
  resource: Resource;
  /** Gerente e administrador podem reservar em nome de outra pessoa (RF24). */
  onBehalf: boolean;
  onChange: (choice: PeriodChoice) => void;
  /** Volta à escolha do recurso. */
  onChangeResource: () => void;
}

/**
 * UC14, RF91 (ADR 0020), para veículo e equipamento: calendário na tela, início e fim ao lado, e a
 * confirmação. Quem decide é a API.
 */
export function PeriodBooking({
  resource,
  date,
  until,
  start,
  end,
  quantity,
  onBehalf,
  onChange,
  onChangeResource,
}: Props) {
  const daily = resource.bookingMode === 'daily';
  const equipment = resource.category === 'equipment';
  const day = date ?? (daily ? undefined : today());
  const lastDay = until ?? day;
  const [owner, setOwner] = useState<Named[]>([]);
  const [units, setUnits] = useState(String(quantity ?? 1));
  const commandId = useCommandId();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const create = useAction(createReservation, RESERVATION_WRITES);
  // O funcionamento do dia vem junto da agenda; a reserva por dia não depende dele.
  const agenda = useAgenda(resource.id, day ?? today(), day ?? today());
  const opening = agenda.data?.businessHours.find(
    (item) => item.weekday === weekdayOf(day ?? today()),
  );

  const chosen = daily ? undefined : periodOf(day ?? today(), start, end);
  // Dia passado (ou hoje, na reserva por dia) a API recusa: não há o que reservar.
  const startsToday = daily && day === today();
  const period =
    daily && day && lastDay && day > today() && lastDay >= day
      ? { startAt: toInstant(day, '00:00'), endAt: toInstant(addDays(lastDay, 1), '00:00') }
      : !daily && day && day >= today()
        ? chosen
        : undefined;
  const validUnits = !equipment || /^[1-9]\d{0,3}$/.test(units);

  const change = (choice: PeriodChoice) => {
    create.reset();
    onChange(choice);
  };

  let when = '';
  if (period && day && lastDay) {
    when = daily
      ? `${formatLongDay(day)} a ${formatLongDay(lastDay)}`
      : `${formatLongDay(day)} · ${String(start)} às ${String(end)}`;
  }

  const reserve = () => {
    if (!period) return;
    const body = {
      resourceId: resource.id,
      ...(daily
        ? { startDate: day, endDate: lastDay }
        : { startAt: period.startAt, endAt: period.endAt }),
      ownerId: owner[0]?.id,
      quantity: equipment ? Number(units) : undefined,
    };
    create.mutate(
      { ...body, commandId: commandId(body) },
      {
        onSuccess: ({ id }) => void navigate({ to: '/reservas/$id', params: { id } }),
        // Recusada, a leitura de livres pode estar velha.
        onError: () => void queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
      },
    );
  };

  const picker = (
    <>
      {daily ? (
        <AgendaRangeCalendar
          from={day}
          to={until}
          className={BOOKING_CALENDAR_CLASS}
          onSelect={(from, to) => {
            change({ date: from, until: to, quantity });
          }}
        />
      ) : (
        <AgendaCalendar
          date={day ?? ''}
          className={BOOKING_CALENDAR_CLASS}
          onSelect={(value) => {
            change({ date: value, start, end, quantity });
          }}
        />
      )}
      {daily ? (
        <p className="text-sm text-muted-foreground">
          {day
            ? `Primeiro dia: ${formatLongDay(day)}. Último dia: ${formatLongDay(lastDay ?? day)}.`
            : 'Escolha o primeiro dia e, depois, o último.'}
        </p>
      ) : (
        agenda.data && (
          <MapPeriodFields
            opening={opening}
            start={start}
            end={end}
            onPeriodChange={(nextStart, nextEnd) => {
              change({ date: day, start: nextStart, end: nextEnd, quantity });
            }}
          />
        )
      )}
      {equipment && (
        <Field
          id="quantity"
          label="Unidades"
          inputMode="numeric"
          value={units}
          error={validUnits ? undefined : 'Informe um número a partir de 1.'}
          onChange={(event) => {
            const value = event.target.value;
            setUnits(value);
            if (/^[1-9]\d{0,3}$/.test(value)) {
              change({ date, until, start, end, quantity: Number(value) });
            }
          }}
        />
      )}
    </>
  );

  return (
    <>
      <Steps
        current={period ? 4 : 3}
        back={{ label: 'Voltar aos recursos', onClick: onChangeResource }}
      />
      <ErrorAlert errors={[agenda.error]} />
      <BookingLayout resource={resource} title={when || 'Reserva'} picker={picker}>
        <div className="flex flex-col gap-7.5">
          {/* A região viva existe antes do texto, para o leitor de tela anunciar. */}
          <div aria-live="polite">
            {/* Depois de reservar, a própria reserva não vira "já reservado" antes de sair. */}
            {period && day && lastDay && !create.isPending && !create.isSuccess && (
              <PeriodAvailability
                resource={resource}
                from={day}
                to={daily ? lastDay : day}
                startAt={period.startAt}
                endAt={period.endAt}
              />
            )}
          </div>
          {startsToday && (
            <p className="text-center text-muted-foreground">
              {messageFor('DAILY_STARTS_TOMORROW')}
            </p>
          )}
          {!period && !startsToday && (
            <p className="text-center text-muted-foreground">
              {daily
                ? 'Escolha os dias no calendário para reservar.'
                : 'Escolha o início e o fim, abaixo do calendário, para reservar.'}
            </p>
          )}
          {period && (
            <>
              {onBehalf && (
                <PeoplePicker
                  id="owner"
                  label="Reservar em nome de (opcional)"
                  chosen={owner}
                  max={1}
                  onChange={setOwner}
                />
              )}
              <ErrorAlert errors={[create.error]} />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    className="self-center"
                    disabled={!validUnits || create.isPending || create.isSuccess}
                  >
                    Reservar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-w-sm border-0 shadow-card">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmar reserva?</AlertDialogTitle>
                    <AlertDialogDescription>
                      {resource.name}, {when}
                      {equipment && `, ${units} unidade(s)`}.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  {owner[0] && <p className="text-sm">Em nome de {owner[0].name}</p>}
                  <AlertDialogFooter>
                    <AlertDialogCancel>Voltar</AlertDialogCancel>
                    <AlertDialogAction onClick={reserve}>Confirmar reserva</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </BookingLayout>
    </>
  );
}
