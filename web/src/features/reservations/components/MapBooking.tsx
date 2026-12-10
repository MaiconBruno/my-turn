import { cn } from 'cn';
import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { BentoCard, BENTO_GRID_GAP } from '@/components/shared/bento/BentoCard';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Loading } from '@/components/shared/Loading';
import { Steps } from '@/components/shared/Steps';
import { ResourceSummary } from '@/features/resources/components/ResourceSummary';
import type { Resource } from '@/features/resources/types';
import { formatLongDay, weekdayOf } from '@/lib/date';
import { periodOf } from '../period';
import { useAgenda } from '../queries';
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
      <div className={cn('grid grid-cols-1 lg:grid-cols-[40fr_60fr]', BENTO_GRID_GAP)}>
        <div className={cn('flex flex-col', BENTO_GRID_GAP)}>
          <BentoCard title="Recurso">
            <strong>{resource.name}</strong>
            <ResourceSummary resource={resource} />
          </BentoCard>
          <BentoCard title="Escolher data" className="flex-1">
            <AgendaCalendar
              date={date}
              className="w-full! p-0 [--cell-size:--spacing(8.5)] sm:[--cell-size:--spacing(10)] [&_td]:aspect-auto [&_td_button]:aspect-auto [&_td_button]:h-(--cell-size)"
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
          </BentoCard>
        </div>
        <BentoCard title={mapTitle} centerTitle>
          <div className="flex flex-1 flex-col justify-center">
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
          </div>
        </BentoCard>
      </div>
    </>
  );
}
