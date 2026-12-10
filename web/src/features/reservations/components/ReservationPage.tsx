import { Loading } from '@/components/shared/Loading';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { BentoCard } from '@/components/shared/bento/BentoCard';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Page, Section } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { sessionQuery } from '@/features/auth/queries';
import type { SessionUser } from '@/features/auth/types';
import { useResourceOptions } from '@/features/resources/queries';
import { messageFor } from '@/lib/errors';
import { useAction } from '@/lib/use-action';
import { cancelReservation, setParticipants, updateReservation } from '../api';
import { RESERVATION_WRITES, useLeave, useReservation } from '../queries';
import type { Named, Reservation } from '../types';
import { ChangeReservationForm } from './ChangeReservationForm';
import { PeoplePicker } from './PeoplePicker';
import { ReservationSummary } from './ReservationSummary';
import { BlockedNotice } from '@/components/shared/BlockedNotice';

/** UC15, UC17, UC18, UC19. */
export function ReservationPage({ id }: { id: string }) {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const reservation = useReservation(id);

  return (
    <Page title="Reserva">
      <Link to="/reservas" className="text-sm underline">
        Voltar para as reservas
      </Link>
      <ErrorAlert errors={[reservation.error]} />
      {!reservation.data && !reservation.error && <Loading />}
      {reservation.data && user && <Details reservation={reservation.data} user={user} />}
    </Page>
  );
}

/**
 * O que aparece aqui é só conforto de navegação: quem decide se a ação vale, inclusive o prazo,
 * é a API (RNF02).
 */
function Details({ reservation, user }: { reservation: Reservation; user: SessionUser }) {
  // Lido uma vez: a renderização não depende do relógio.
  const [now] = useState(() => Date.now());
  const open =
    (reservation.status === 'pending' || reservation.status === 'confirmed') &&
    Date.parse(reservation.endAt) > now;
  const manages = reservation.canManage;
  const mayChange = user.role !== 'collaborator' || !reservation.requiresApproval;
  const collective = reservation.resource.category === 'room' && reservation.requiresApproval;

  return (
    <>
      <Summary reservation={reservation} cancellable={open && !user.isBlocked && manages} />
      {open && user.isBlocked && <BlockedNotice />}
      {open && !user.isBlocked && (
        <>
          {reservation.participating && <Leave id={reservation.id} />}
          {manages && collective && (
            // A lista salva pode mudar por fora: a versão reinicia o bloco.
            <Participants
              key={`participants-${String(reservation.version)}`}
              reservation={reservation}
            />
          )}
          {manages && mayChange && <Change reservation={reservation} />}
          {manages && !mayChange && (
            <p className="text-sm text-muted-foreground">
              {messageFor('APPROVAL_REQUIRED_TO_CHANGE')}
            </p>
          )}
        </>
      )}
    </>
  );
}

/** O cartão do topo: o resumo e, à direita, o cancelamento (UC18). */
function Summary({ reservation, cancellable }: { reservation: Reservation; cancellable: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState('');
  const cancel = useAction(cancelReservation(reservation.id), RESERVATION_WRITES);

  return (
    <BentoCard
      title="Detalhes"
      action={
        cancellable &&
        !confirming && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setConfirming(true);
            }}
          >
            Cancelar reserva
          </Button>
        )
      }
    >
      <ReservationSummary reservation={reservation} showOwner />
      {reservation.participants.length > 0 && (
        <p className="text-sm">
          Participantes: {reservation.participants.map((person) => person.name).join(', ')}
        </p>
      )}
      {cancellable && confirming && (
        <>
          <Field
            id="reason"
            label="Motivo (opcional)"
            maxLength={500}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
            }}
          />
          <ErrorAlert errors={[cancel.error]} />
          <div className="flex gap-2">
            <Button
              variant="destructive"
              disabled={cancel.isPending}
              onClick={() => {
                cancel.mutate(reason.trim());
              }}
            >
              Confirmar cancelamento
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setConfirming(false);
              }}
            >
              Voltar
            </Button>
          </div>
        </>
      )}
    </BentoCard>
  );
}

function Leave({ id }: { id: string }) {
  const leave = useLeave(id);
  return (
    <Section title="Participação">
      <ErrorAlert errors={[leave.error]} />
      <Button
        variant="outline"
        className="self-start"
        disabled={leave.isPending}
        onClick={() => {
          leave.mutate();
        }}
      >
        Sair da reserva
      </Button>
    </Section>
  );
}

function Participants({ reservation }: { reservation: Reservation }) {
  const resources = useResourceOptions();
  const [chosen, setChosen] = useState<Named[]>(reservation.participants);
  const save = useAction(setParticipants(reservation.id), RESERVATION_WRITES);
  const capacity = resources.data?.find((item) => item.id === reservation.resource.id)?.capacity;
  // Enquanto a capacidade não chega, vale o que já está na sala.
  const places = capacity ? capacity - 1 : Math.max(chosen.length, 2);

  return (
    <Section title="Participantes">
      <PeoplePicker
        id="participants"
        label="Incluir participante"
        chosen={chosen}
        max={places}
        onChange={setChosen}
      />
      <ErrorAlert errors={[resources.error, save.error]} />
      <Button
        className="self-start"
        disabled={save.isPending}
        onClick={() => {
          save.mutate({
            participantIds: chosen.map((person) => person.id),
            version: reservation.version,
          });
        }}
      >
        Salvar participantes
      </Button>
    </Section>
  );
}

function Change({ reservation }: { reservation: Reservation }) {
  const resources = useResourceOptions();
  // A escrita fica fora do formulário, que recomeça a cada versão nova: o aviso não se perde.
  const change = useAction(
    updateReservation(reservation.id),
    RESERVATION_WRITES,
    'Reserva alterada.',
  );
  return (
    <Section title="Alterar reserva">
      <ErrorAlert errors={[resources.error]} />
      <ChangeReservationForm
        key={reservation.version}
        reservation={reservation}
        resource={resources.data?.find((item) => item.id === reservation.resource.id)}
        change={change}
      />
      <ErrorAlert errors={[change.error]} />
    </Section>
  );
}
