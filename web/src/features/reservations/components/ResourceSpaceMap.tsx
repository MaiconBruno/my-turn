import { Link, useNavigate } from '@tanstack/react-router';
import { assignSeats, coversOpening, hoursOn } from '@/components/shared/agenda/occupation';
import { SpaceMap, type Seat } from '@/components/shared/agenda/SpaceMap';
import type { Opening } from '@/components/shared/agenda/types';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { toInstant, weekdayOf } from '@/lib/date';
import { useOccupancy } from '../queries';
import type { Occupancy } from '../types';

type Entry = Occupancy['entries'][number];

interface Props {
  resource: Resource;
  date: string;
  businessHours: Opening[];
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

/**
 * RF86: o espaço no dia escolhido. Um lugar segue livre enquanto houver horário dentro do
 * funcionamento; quem decide se a reserva vale é a API.
 */
export function ResourceSpaceMap({ resource, date, businessHours }: Props) {
  const navigate = useNavigate();
  const occupancy = useOccupancy(resource.id, date);
  // Falha ao atualizar não apaga o que já está na tela.
  if (occupancy.error && !occupancy.data) return <ErrorAlert errors={[occupancy.error]} />;
  if (!occupancy.data) return <p className="text-muted-foreground">Carregando…</p>;

  const opening = businessHours.find((day) => day.weekday === weekdayOf(date));
  if (!opening) return <p className="text-muted-foreground">Fechado neste dia.</p>;

  // A API não aceita reserva no passado: o que já passou não aparece como livre. O relógio é o
  // da última leitura, que se atualiza sozinha.
  const now = occupancy.dataUpdatedAt;
  const over = now >= Date.parse(toInstant(date, opening.closesAt));
  const hasTime = (periods: Entry[]) => !over && !coversOpening(periods, date, opening, now);
  const layout = resource.layout ?? 'single';
  const meeting = layout === 'meeting';
  const search = { recurso: resource.id, data: date };
  const reserve = (
    <Button asChild>
      <Link to="/reservas/nova" search={search}>
        Abrir reserva
      </Link>
    </Button>
  );

  const seats: Seat[] = groupsOf(resource, occupancy.data).map((group, index) => {
    const free = hasTime(group.entries);
    const mine = group.entries.some((entry) => entry.mine);
    // Na sala de reunião a reserva é da sala inteira: a ação fica abaixo do desenho.
    const opens = free && resource.isActive && !meeting;
    const details = group.entries.map((entry, at) =>
      [hoursOn(entry, date), group.people[at]].filter(Boolean).join(' · '),
    );
    const notes = [
      group.entries.length === 0 && free && 'Livre o dia todo',
      mine && !over && (free ? 'Ainda há horário livre' : 'Sem horário livre'),
    ].filter((note): note is string => typeof note === 'string');
    return {
      id: `${resource.id}-${String(index)}`,
      name: group.name,
      label: group.label,
      state: mine ? 'mine' : over ? 'closed' : free ? 'free' : 'occupied',
      details: [...details, ...notes],
      people: group.people,
      action: opens ? reserve : undefined,
      onOpen: opens ? () => void navigate({ to: '/reservas/nova', search }) : undefined,
    };
  });

  const footer = !resource.isActive ? (
    <p className="text-muted-foreground">Recurso inativo: não aceita reserva.</p>
  ) : meeting && hasTime(occupancy.data.entries) ? (
    <div className="self-center">{reserve}</div>
  ) : undefined;

  return <SpaceMap label="Mapa do espaço" layout={layout} seats={seats} footer={footer} />;
}
