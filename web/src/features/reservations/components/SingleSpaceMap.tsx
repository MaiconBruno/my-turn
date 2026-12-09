import { Link } from '@tanstack/react-router';
import { coversOpening, hoursOn } from '@/components/shared/agenda/occupation';
import { SpaceMap } from '@/components/shared/agenda/SpaceMap';
import type { Opening } from '@/components/shared/agenda/types';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { toInstant, weekdayOf } from '@/lib/date';
import { useOccupancy } from '../queries';

interface Props {
  resource: Resource;
  date: string;
  businessHours: Opening[];
}

/**
 * RF86: sala ou estação individual no dia escolhido. O lugar segue livre enquanto houver horário
 * dentro do funcionamento; quem decide se a reserva vale é a API.
 */
export function SingleSpaceMap({ resource, date, businessHours }: Props) {
  const occupancy = useOccupancy(resource.id, date);
  // Falha ao atualizar não apaga o que já está na tela.
  if (occupancy.error && !occupancy.data) return <ErrorAlert errors={[occupancy.error]} />;
  if (!occupancy.data) return <p className="text-muted-foreground">Carregando…</p>;

  const { entries } = occupancy.data;
  const opening = businessHours.find((day) => day.weekday === weekdayOf(date));
  if (!opening) return <p className="text-muted-foreground">Fechado neste dia.</p>;

  // A API não aceita reserva no passado: o que já passou não aparece como livre.
  // O relógio é o da última leitura: a consulta se atualiza sozinha.
  const now = occupancy.dataUpdatedAt;
  const over = now >= Date.parse(toInstant(date, opening.closesAt));
  const full = !over && coversOpening(entries, date, opening, now);
  const free = !over && !full;
  const mine = entries.some((entry) => entry.mine);
  const details = entries.map((entry) =>
    [hoursOn(entry, date), entry.ownerName].filter(Boolean).join(' · '),
  );

  const notes = [
    details.length === 0 && free && 'Livre o dia todo',
    mine && !over && (full ? 'Sem horário livre' : 'Ainda há horário livre'),
    !resource.isActive && 'Recurso inativo',
  ].filter((note): note is string => typeof note === 'string');

  return (
    <SpaceMap
      label="Mapa do espaço"
      seats={[
        {
          id: resource.id,
          name: resource.name,
          state: mine ? 'mine' : over ? 'closed' : full ? 'occupied' : 'free',
          details: [...details, ...notes],
          people: [...new Set(entries.map((entry) => entry.ownerName))],
          action:
            free && resource.isActive ? (
              <Button asChild>
                <Link to="/reservas/nova" search={{ recurso: resource.id, data: date }}>
                  Abrir reserva
                </Link>
              </Button>
            ) : undefined,
        },
      ]}
    />
  );
}
