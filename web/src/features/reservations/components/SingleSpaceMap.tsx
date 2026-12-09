import { Link } from '@tanstack/react-router';
import { coversOpening, hoursOn } from '@/components/shared/agenda/occupation';
import { SpaceMap } from '@/components/shared/agenda/SpaceMap';
import type { Opening } from '@/components/shared/agenda/types';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { weekdayOf } from '@/lib/date';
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
  if (occupancy.error) return <ErrorAlert errors={[occupancy.error]} />;
  if (!occupancy.data) return <p className="text-muted-foreground">Carregando…</p>;

  const { entries } = occupancy.data;
  const opening = businessHours.find((day) => day.weekday === weekdayOf(date));
  if (!opening) return <p className="text-muted-foreground">Fechado neste dia.</p>;

  const full = coversOpening(entries, date, opening);
  const mine = entries.some((entry) => entry.mine);
  const details = entries.map((entry) =>
    [hoursOn(entry, date), entry.ownerName].filter(Boolean).join(' · '),
  );

  return (
    <SpaceMap
      label="Mapa do espaço"
      seats={[
        {
          id: resource.id,
          name: resource.name,
          state: mine ? 'mine' : full ? 'occupied' : 'free',
          details: details.length > 0 ? details : ['Livre o dia todo'],
          action:
            !full && resource.isActive ? (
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
