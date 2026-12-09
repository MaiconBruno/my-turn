import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Section } from '@/components/shared/Page';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { userKeys } from '@/features/users/queries';
import { useAction } from '@/lib/use-action';
import { addMember, renameTeam, sendManagerRequest } from '../api';
import { teamKeys } from '../queries';
import type { Named, Team } from '../types';

const CHANGED = [teamKeys.all, userKeys.all];

interface Props {
  team: Team;
  /** Colaboradores sem equipe: os únicos que o gerente traz direto (RF52). */
  teamless: (Named & { isBlocked: boolean })[];
  managers: Named[];
}

export function ManagerTeamCard({ team, teamless, managers }: Props) {
  const [name, setName] = useState(team.name);
  const [toManagerId, setToManagerId] = useState('');
  const [type, setType] = useState<'join' | 'handover'>('join');
  const rename = useAction((value: string) => renameTeam(team.id, value), CHANGED);
  const add = useAction((userId: string) => addMember(team.id, userId), CHANGED);
  const send = useAction(sendManagerRequest, [teamKeys.managerRequests]);

  return (
    <Section title={team.name}>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          rename.mutate(name);
        }}
      >
        <Field
          id={`nome-${team.id}`}
          label={`Nome de ${team.name}`}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
        <Button type="submit" variant="outline" disabled={!name.trim() || name === team.name}>
          Renomear
        </Button>
      </form>
      <ErrorAlert errors={[rename.error, add.error, send.error]} />

      <p className="text-sm">Gerentes: {team.managers.map((manager) => manager.name).join(', ')}</p>

      <h3 className="text-sm font-medium">Colaboradores</h3>
      {team.members.length === 0 && (
        <p className="text-sm text-muted-foreground">Nenhum colaborador.</p>
      )}
      <ul aria-label={`Colaboradores de ${team.name}`} className="flex flex-col gap-1 text-sm">
        {team.members.map((member) => (
          <li key={member.id}>
            {member.name} <span className="text-muted-foreground">{member.email}</span>
          </li>
        ))}
      </ul>
      <SelectField
        id={`membro-${team.id}`}
        label={`Adicionar colaborador sem equipe a ${team.name}`}
        value=""
        disabled={add.isPending}
        options={[
          { value: '', label: 'Escolha…' },
          ...teamless
            .filter((user) => !user.isBlocked)
            .map((user) => ({ value: user.id, label: user.name })),
        ]}
        onChange={(event) => {
          add.mutate(event.target.value);
        }}
      />

      <h3 className="text-sm font-medium">Passar ou integrar gerente</h3>
      <form
        className="grid items-end gap-3 sm:grid-cols-3"
        onSubmit={(event) => {
          event.preventDefault();
          send.mutate(
            { teamId: team.id, toManagerId, type },
            {
              onSuccess: () => {
                setToManagerId('');
              },
            },
          );
        }}
      >
        <SelectField
          id={`tipo-${team.id}`}
          label={`O que fazer com ${team.name}`}
          value={type}
          options={[
            { value: 'join', label: 'Integrar (gerenciar juntos)' },
            { value: 'handover', label: 'Passar (você deixa a equipe)' },
          ]}
          onChange={(event) => {
            setType(event.target.value as 'join' | 'handover');
          }}
        />
        <SelectField
          id={`destino-${team.id}`}
          label={`Gerente que recebe o pedido de ${team.name}`}
          value={toManagerId}
          options={[
            { value: '', label: 'Escolha…' },
            ...managers.map((manager) => ({ value: manager.id, label: manager.name })),
          ]}
          onChange={(event) => {
            setToManagerId(event.target.value);
          }}
        />
        <Button type="submit" variant="outline" disabled={!toManagerId || send.isPending}>
          Enviar pedido
        </Button>
      </form>
    </Section>
  );
}
