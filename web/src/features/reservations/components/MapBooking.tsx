import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Loading } from '@/components/shared/Loading';
import { Steps } from '@/components/shared/Steps';
import type { Resource } from '@/features/resources/types';
import { formatLongDay, weekdayOf } from '@/lib/date';
import { periodOf } from '../period';
import { useAgenda } from '../queries';
import { BOOKING_CALENDAR_CLASS, BookingLayout } from './BookingLayout';
import { MapPeriodFields, ResourceSpaceMap } from './ResourceSpaceMap';

interface Props {
  resource: Resource;
  date: string;
  /** Início e fim escolhidos para o mapa do espaço (HH:MM). */
  start?: string;
  end?: string;
  onDateChange: (date: string) => void;
  onPeriodChange: (start?: string, end?: string) => void;
  /** Volta à escolha do recurso. */
  onChangeResource: () => void;
}

/**
 * UC14, RF86 em passos (FE-23), para sala e estação: data e horário, depois a reserva no mapa. No
 * celular o recurso vem primeiro, depois a data e o horário, e então o mapa.
 */
export function MapBooking({
  resource,
  date,
  start,
  end,
  onDateChange,
  onPeriodChange,
  onChangeResource,
}: Props) {
  // O funcionamento do dia vem junto da agenda do recurso.
  const agenda = useAgenda(resource.id, date, date);
  const opening = agenda.data?.businessHours.find((day) => day.weekday === weekdayOf(date));
  const period = periodOf(date, start, end);
  // ADR 0018: o título do mapa é só o que foi escolhido, data e horário.
  const mapTitle = period
    ? `${formatLongDay(date)} · ${period.start} às ${period.end}`
    : formatLongDay(date);

  return (
    <>
      <Steps
        current={period ? 4 : 3}
        back={
          period
            ? {
                label: 'Voltar à data e horário',
                onClick: () => {
                  onPeriodChange(undefined, undefined);
                },
              }
            : { label: 'Voltar aos recursos', onClick: onChangeResource }
        }
      />
      <ErrorAlert errors={[agenda.error]} />
      <BookingLayout
        resource={resource}
        title={mapTitle}
        picker={
          <>
            <AgendaCalendar
              date={date}
              className={BOOKING_CALENDAR_CLASS}
              onSelect={onDateChange}
            />
            {agenda.data && (
              <MapPeriodFields
                opening={opening}
                start={start}
                end={end}
                onPeriodChange={onPeriodChange}
              />
            )}
          </>
        }
      >
        {!agenda.data && !agenda.error && <Loading className="min-h-96 justify-center" />}
        {agenda.data && (
          <ResourceSpaceMap
            resource={resource}
            date={date}
            opening={opening}
            start={start}
            end={end}
          />
        )}
      </BookingLayout>
    </>
  );
}
