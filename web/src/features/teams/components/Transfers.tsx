import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { clearErrors, useAction } from '@/lib/use-action';
import { cancelTransfer, requestTransfer } from '../api';
import { teamKeys, useSentTransfers, useTeamDirectory, useTransferCandidates } from '../queries';
import type { Named } from '../types';

/** UC07, UC32: o gerente pede pela origem ou pelo destino e cancela o que pediu (RF11, RF67). */
export function Transfers({
  teams,
  page,
  onPageChange,
}: {
  teams?: Named[];
  page: number;
  onPageChange: (page: number) => void;
}) {
  const candidates = useTransferCandidates();
  const directory = useTeamDirectory();
  const sent = useSentTransfers(page);
  const [userId, setUserId] = useState('');
  const [toTeamId, setToTeamId] = useState('');
  const request = useAction(requestTransfer, [teamKeys.transfers]);
  const cancel = useAction(cancelTransfer, [teamKeys.transfers]);
  const mine = new Set(teams?.map((team) => team.id));
  const chosen = candidates.data?.find((one) => one.id === userId);
  // Uma das duas pontas precisa ser uma equipe do gerente.
  const destinations = (directory.data ?? []).filter(
    (team) =>
      chosen && team.id !== chosen.team.id && (mine.has(chosen.team.id) || mine.has(team.id)),
  );

  return (
    <Section title="Transferências">
      {teams?.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Crie uma equipe ou integre-se a uma para pedir transferências.
        </p>
      ) : (
        <form
          className="grid items-end gap-x-3 gap-y-7.5 sm:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault();
            clearErrors(request, cancel);
            request.mutate(
              { userId, toTeamId },
              {
                onSuccess: () => {
                  setUserId('');
                  setToTeamId('');
                },
              },
            );
          }}
        >
          <SelectField
            id="transferir-quem"
            label="Colaborador a transferir"
            value={userId}
            options={[
              { value: '', label: 'Escolha…' },
              ...(candidates.data ?? []).map((one) => ({
                value: one.id,
                label: `${one.name} (${one.team.name})`,
              })),
            ]}
            onChange={(event) => {
              setUserId(event.target.value);
              setToTeamId('');
            }}
          />
          <SelectField
            id="transferir-para"
            label="Equipe de destino"
            value={toTeamId}
            options={[
              { value: '', label: 'Escolha…' },
              ...destinations.map((team) => ({ value: team.id, label: team.name })),
            ]}
            onChange={(event) => {
              setToTeamId(event.target.value);
            }}
          />
          <Button type="submit" disabled={!userId || !toTeamId || request.isPending}>
            Pedir transferência
          </Button>
        </form>
      )}
      <ErrorAlert errors={[request.error, cancel.error, candidates.error, directory.error]} />
      <QueryList
        label="Transferências que você pediu"
        query={sent}
        items={sent.data?.items}
        empty="Nenhuma transferência aguardando resposta."
        pagination={{ page, data: sent.data, onPageChange }}
      >
        {(one) => (
          <>
            <span className="text-sm">
              <strong>{one.userName}</strong>: {one.fromTeamName} → {one.toTeamName}
            </span>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Cancelar transferência de ${one.userName}`}
              disabled={cancel.isPending}
              onClick={() => {
                clearErrors(request, cancel);
                cancel.mutate(one.id);
              }}
            >
              Cancelar pedido
            </Button>
          </>
        )}
      </QueryList>
    </Section>
  );
}
