import { cn } from 'cn';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Section } from '@/components/shared/Page';
import { BentoCard, BENTO_GRID_GAP } from '@/components/shared/bento/BentoCard';
import { ResourceSummary } from '@/features/resources/components/ResourceSummary';
import { Steps } from '@/components/shared/Steps';
import { Button } from '@/components/ui/button';
import type { Resource } from '@/features/resources/types';
import { addDays, formatLongDay, today, toInstant } from '@/lib/date';
import { useAction } from '@/lib/use-action';
import { createReservation } from '../api';
import { useCommandId } from '../command';
import { periodOf } from '../period';
import { RESERVATION_WRITES, reservationKeys } from '../queries';
import { bookingSchema, bookingValues, toPeriod, type BookingValues } from '../schemas';
import type { Named, NewReservation } from '../types';
import { PeoplePicker } from './PeoplePicker';
import { PeriodAvailability } from './PeriodAvailability';
import { PeriodFields } from './PeriodFields';

interface Props {
  resource: Resource;
  date?: string;
  /** Gerente e administrador podem reservar em nome de outra pessoa (RF24). */
  onBehalf: boolean;
  /** Volta à escolha do recurso. */
  onChangeResource: () => void;
}

/**
 * UC14 em passos (FE-23), para veículo e equipamento: data e horário, depois a confirmação. Um formulário só, para os
 * valores e a chave do pedido (RNF07) sobreviverem à ida e volta; a API continua quem decide.
 */
export function NewReservationForm({ resource, date, onBehalf, onChangeResource }: Props) {
  const [step, setStep] = useState<3 | 4>(3);
  const daily = resource.bookingMode === 'daily';
  const equipment = resource.category === 'equipment';
  const [owner, setOwner] = useState<Named[]>([]);
  const commandId = useCommandId();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const create = useAction(createReservation, RESERVATION_WRITES);
  const { register, control, handleSubmit, formState, getValues } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema(daily, equipment)),
    defaultValues: bookingValues(date),
  });

  // O período já preenchido, para mostrar o que está livre nele (RF88, RF89).
  const [startDate, lastDate, startTime, endTime] = useWatch({
    control,
    name: ['startDate', 'endDate', 'startTime', 'endTime'],
  });
  const endDate = daily ? lastDate : startDate;
  // Dia passado (ou hoje, na reserva por dia) a API recusa: não há o que mostrar.
  const period =
    daily && startDate > today() && endDate >= startDate
      ? { startAt: toInstant(startDate, '00:00'), endAt: toInstant(addDays(endDate, 1), '00:00') }
      : !daily && startDate >= today()
        ? periodOf(startDate, startTime, endTime)
        : undefined;
  // Depois de reservar, a própria reserva não vira "já reservado" antes de sair da tela.
  const showFree = !create.isPending && !create.isSuccess;

  const submit = (values: BookingValues) => {
    const body: Omit<NewReservation, 'commandId'> = {
      resourceId: resource.id,
      ...toPeriod(values, daily),
      ownerId: owner[0]?.id,
      quantity: equipment ? Number(values.quantity) : undefined,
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

  const when = () => {
    const { startDate, endDate, startTime, endTime } = getValues();
    return daily
      ? `${formatLongDay(startDate)} a ${formatLongDay(endDate)}`
      : `${formatLongDay(startDate)} · ${startTime} às ${endTime}`;
  };

  return (
    <>
      <Steps
        current={step}
        back={
          step === 3
            ? { label: 'Voltar aos recursos', onClick: onChangeResource }
            : {
                label: 'Voltar à data e horário',
                onClick: () => {
                  create.reset();
                  setStep(3);
                },
              }
        }
      />
      {/* Mesma disposição das salas: o recurso à esquerda; data e botão à direita. */}
      <div className={cn('grid grid-cols-1 lg:grid-cols-[40fr_60fr]', BENTO_GRID_GAP)}>
        <BentoCard title="Recurso">
          <strong>{resource.name}</strong>
          <ResourceSummary resource={resource} />
        </BentoCard>
        <Section title={step === 3 ? 'Data e horário' : 'Confirmar'}>
          {/* A região viva existe antes do texto, para o leitor de tela anunciar. */}
          <div aria-live="polite">
            {period && showFree && (
              <PeriodAvailability
                resource={resource}
                from={startDate}
                to={endDate}
                startAt={period.startAt}
                endAt={period.endAt}
              />
            )}
          </div>
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(event) =>
              void handleSubmit(
                step === 3
                  ? () => {
                      setStep(4);
                    }
                  : submit,
              )(event)
            }
          >
            {step === 3 ? (
              <>
                <PeriodFields
                  daily={daily}
                  equipment={equipment}
                  register={register}
                  control={control}
                  errors={formState.errors}
                />
                <Button key="next" type="submit" className="self-center">
                  Continuar
                </Button>
              </>
            ) : (
              <>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted-foreground">Recurso</dt>
                  <dd>{resource.name}</dd>
                  <dt className="text-muted-foreground">Quando</dt>
                  <dd>{when()}</dd>
                  {equipment && (
                    <>
                      <dt className="text-muted-foreground">Unidades</dt>
                      <dd>{getValues('quantity')}</dd>
                    </>
                  )}
                </dl>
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
                <Button
                  key="book"
                  type="submit"
                  className="self-center"
                  disabled={create.isPending || create.isSuccess}
                >
                  Reservar
                </Button>
              </>
            )}
          </form>
        </Section>
      </div>
    </>
  );
}
