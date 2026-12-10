import { Loading } from '@/components/shared/Loading';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { BlockedNotice } from '@/components/shared/BlockedNotice';
import { assignSeats, hoursOn } from '@/components/shared/agenda/occupation';
import { SpaceMap, type Seat } from '@/components/shared/agenda/SpaceMap';
import type { Opening } from '@/components/shared/agenda/types';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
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
import { sessionQuery } from '@/features/auth/queries';
import type { Resource } from '@/features/resources/types';
import { formatLongDay } from '@/lib/date';
import { notifySuccess } from '@/lib/notify';
import { useAction } from '@/lib/use-action';
import { createReservation } from '../api';
import { useCommandId } from '../command';
import { periodOf, type Period } from '../period';
import { RESERVATION_WRITES, useOccupancy } from '../queries';
import type { Named, Occupancy } from '../types';
import { PeoplePicker } from './PeoplePicker';

type Entry = Occupancy['entries'][number];

interface Props {
  resource: Resource;
  date: string;
  /** Funcionamento do dia escolhido; sem ele, o dia está fechado. */
  opening?: Opening;
  /** Início e fim escolhidos (HH:MM); o mapa só aparece com os dois. */
  start?: string;
  end?: string;
}

interface Group {
  name: string;
  label?: string;
  entries: Entry[];
  /** Quem aparece em cada ocupação do lugar, na mesma ordem. */
  people: (string | null)[];
}

/** Os lugares do desenho conforme o tipo de espaço (ADR 0016). */
function groupsOf(resource: Resource, { entries, total }: Occupancy): Group[] {
  const layout = resource.layout ?? 'single';
  if (layout === 'single') {
    return [{ name: resource.name, entries, people: entries.map((entry) => entry.ownerName) }];
  }
  if (layout === 'shared_table') {
    // RF87: cada reserva toma um lugar; o lugar não é escolhido, só contado.
    const lanes = assignSeats(entries);
    return Array.from({ length: total }, (_, index) => {
      const own = lanes[index] ?? [];
      const label = `A${String(index + 1)}`;
      return { name: `Lugar ${label}`, label, entries: own, people: own.map((e) => e.ownerName) };
    });
  }
  // RF32: na sala de reunião a reserva toma o dono e os participantes; só o dono tem nome.
  return Array.from({ length: total }, (_, index) => {
    const own = entries.filter((entry) => entry.seats > index);
    return {
      name: `Lugar ${String(index + 1)}`,
      entries: own,
      people: own.map((entry) => (index === 0 ? entry.ownerName : null)),
    };
  });
}

/** O mapa no período escolhido e a reserva feita ali mesmo (UC14, RF86). */
function PeriodMap({
  resource,
  date,
  period,
}: {
  resource: Resource;
  date: string;
  period: Period;
}) {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const occupancy = useOccupancy(resource.id, date);
  const [owner, setOwner] = useState<Named[]>([]);
  const [participants, setParticipants] = useState<Named[]>([]);
  const commandId = useCommandId();
  const create = useAction(createReservation, RESERVATION_WRITES);

  // Falha ao atualizar não apaga o que já está na tela.
  if (occupancy.error && !occupancy.data) return <ErrorAlert errors={[occupancy.error]} />;
  if (!occupancy.data) return <Loading className="min-h-96 justify-center" />;

  const layout = resource.layout ?? 'single';
  const meeting = layout === 'meeting';
  const table = layout === 'shared_table';
  const from = Date.parse(period.startAt);
  const to = Date.parse(period.endAt);
  // Só o que cruza o período conta; o resto do dia não ocupa o lugar agora.
  const entries = occupancy.data.entries.filter(
    (entry) => Date.parse(entry.startAt) < to && Date.parse(entry.endAt) > from,
  );
  // RF25: a API não aceita reserva no passado. O relógio é o da última leitura.
  const past = from < occupancy.dataUpdatedAt;
  // A sala de reunião é reservada inteira: qualquer reserva no período a ocupa (RF32).
  const roomTaken = meeting && entries.length > 0;
  const bookable = resource.isActive && !past && !user?.isBlocked;

  const seats: Seat[] = groupsOf(resource, { ...occupancy.data, entries }).map((group, index) => {
    const mine = group.entries.some((entry) => entry.mine);
    const taken = group.entries.length > 0 || roomTaken;
    const state = mine ? 'mine' : past ? 'closed' : taken ? 'occupied' : 'free';
    return {
      id: `${resource.id}-${String(index)}`,
      name: group.name,
      label: group.label,
      state,
      details: group.entries.map((entry, at) =>
        [hoursOn(entry, date), group.people[at]].filter(Boolean).join(' · '),
      ),
      people: group.people,
    };
  });

  const free = seats.some((seat) => seat.state === 'free');
  const places = resource.category === 'room' ? (resource.capacity ?? 1) - 1 : 0;
  const onBehalf = user?.role !== 'collaborator';

  // RF32: na sala de reunião livre, as cadeiras acompanham quem entra na reserva: o dono primeiro.
  const holder = owner[0] ?? user;
  // O dono nunca é participante: a mesma pessoa não ocupa duas cadeiras.
  const guests = participants.filter((person) => person.id !== holder?.id);
  const joining =
    meeting && bookable && free && holder ? [holder, ...guests].map((one) => one.name) : [];
  const drawn = seats.map((seat, index): Seat => {
    const name = joining[index];
    if (name === undefined) return seat;
    return { ...seat, state: 'chosen', details: [name], people: [name] };
  });

  const reserve = () => {
    const body = {
      resourceId: resource.id,
      startAt: period.startAt,
      endAt: period.endAt,
      ownerId: owner[0]?.id,
      participantIds: places > 0 ? guests.map((person) => person.id) : undefined,
    };
    create.mutate(
      { ...body, commandId: commandId(body) },
      {
        onSuccess: ({ status }) => {
          // RF28: sala de reunião espera o gerente; o resto já sai confirmado.
          notifySuccess(
            status === 'pending' ? 'Reserva enviada para aprovação.' : 'Reserva confirmada.',
          );
          setOwner([]);
          setParticipants([]);
        },
      },
    );
  };

  const hint = !resource.isActive
    ? 'Recurso inativo: não aceita reserva.'
    : past
      ? 'Esse horário já passou. Escolha outro.'
      : !free
        ? 'Sem lugar livre nesse horário.'
        : // ADR 0016: a mesa conta lugares; a reserva toma um dos livres, sem lugar marcado.
          table
          ? 'A reserva ocupa um dos lugares livres da mesa; o lugar não é marcado.'
          : undefined;

  const footer = (
    <div className="flex flex-col gap-7.5">
      {hint && <p className="text-center text-muted-foreground">{hint}</p>}
      {user?.isBlocked && <BlockedNotice />}
      {bookable && free && (
        <>
          {onBehalf && (
            <PeoplePicker
              id="map-owner"
              label="Reservar em nome de (opcional)"
              chosen={owner}
              max={1}
              onChange={setOwner}
            />
          )}
          {places > 0 && (
            <PeoplePicker
              id="map-participants"
              label="Participantes"
              chosen={guests}
              exclude={holder?.id}
              max={places}
              onChange={setParticipants}
            />
          )}
        </>
      )}
      <ErrorAlert errors={[create.error]} />
      {bookable && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className="self-center" disabled={!free || create.isPending}>
              Reservar das {period.start} às {period.end}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-sm border-0 shadow-card">
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar reserva?</AlertDialogTitle>
              <AlertDialogDescription>
                {resource.name}, {formatLongDay(date)}, das {period.start} às {period.end}.
              </AlertDialogDescription>
            </AlertDialogHeader>
            {(owner.length > 0 || guests.length > 0) && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                {owner[0] && (
                  <>
                    <dt className="text-muted-foreground">Em nome de</dt>
                    <dd>{owner[0].name}</dd>
                  </>
                )}
                {guests.length > 0 && (
                  <>
                    <dt className="text-muted-foreground">Participantes</dt>
                    <dd>{guests.map((person) => person.name).join(', ')}</dd>
                  </>
                )}
              </dl>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel>Voltar</AlertDialogCancel>
              <AlertDialogAction onClick={reserve}>Confirmar reserva</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );

  return <SpaceMap label="Mapa do espaço" layout={layout} seats={drawn} footer={footer} />;
}

interface FieldsProps {
  /** Funcionamento do dia escolhido; sem ele, o dia está fechado. */
  opening?: Opening;
  start?: string;
  end?: string;
  onPeriodChange: (start?: string, end?: string) => void;
}

/** Início e fim do período, abaixo do calendário (ADR 0018). */
export function MapPeriodFields({ opening, start = '', end = '', onPeriodChange }: FieldsProps) {
  if (!opening)
    return <p className="text-muted-foreground">Fechado neste dia: escolha outra data.</p>;
  const wrong = Boolean(start && end && end <= start);
  const change = (nextStart: string, nextEnd: string) => {
    onPeriodChange(nextStart || undefined, nextEnd || undefined);
  };
  return (
    <div className="flex flex-col gap-7.5">
      <div className="grid gap-x-3 gap-y-7.5 sm:grid-cols-2">
        <Field
          id="map-start"
          label="Início"
          type="time"
          value={start}
          onChange={(event) => {
            change(event.target.value, end);
          }}
        />
        <Field
          id="map-end"
          label="Fim"
          type="time"
          value={end}
          error={wrong ? 'O fim precisa ser depois do início.' : undefined}
          onChange={(event) => {
            change(start, event.target.value);
          }}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Funcionamento neste dia: {opening.opensAt} às {opening.closesAt}.
      </p>
    </div>
  );
}

/**
 * RF86: primeiro a data e o horário (no cartão do calendário); depois o mapa mostra o que
 * está ocupado nesse período e a reserva é feita ali, sem trocar de tela. Quem decide é a API.
 */
export function ResourceSpaceMap({ resource, date, opening, start, end }: Props) {
  if (!opening) return <p className="text-center text-muted-foreground">Fechado neste dia.</p>;
  const period = periodOf(date, start, end);
  if (!period) {
    return (
      <p className="text-center text-muted-foreground">
        Escolha o início e o fim, abaixo do calendário, para ver o que está livre nesse horário.
      </p>
    );
  }
  // Trocar o período começa uma escolha nova: sem participante nem erro antigo.
  return (
    <PeriodMap
      key={`${date}-${period.start}-${period.end}`}
      resource={resource}
      date={date}
      period={period}
    />
  );
}
