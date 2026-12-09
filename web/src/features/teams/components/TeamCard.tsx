import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Section } from '@/components/shared/Page';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { userKeys } from '@/features/users/queries';
import type { User } from '@/features/users/types';
import { useAction } from '@/lib/use-action';
import { addMember, removeMember, renameTeam, setManagers } from '../api';
import { teamKeys } from '../queries';
import type { Team } from '../types';

const CHANGED = [teamKeys.all, userKeys.all];

/** UC25, UC28, UC06, RF10: o admin edita nome, gerentes e membros. */
export function TeamCard({ team, users }: { team: Team; users: User[] }) {
  const [name, setName] = useState(team.name);
  const rename = useAction((value: string) => renameTeam(team.id, value), CHANGED);
  const managers = useAction((ids: string[]) => setManagers(team.id, ids), CHANGED);
  const add = useAction((userId: string) => addMember(team.id, userId), CHANGED);
  const remove = useAction((userId: string) => removeMember(team.id, userId), CHANGED);
  // Cada gravação parte da lista da tela: enquanto uma não volta, nenhuma outra sai.
  const busy = managers.isPending || add.isPending || remove.isPending;
  const managerIds = team.managers.map((manager) => manager.id);
  const memberIds = new Set(team.members.map((member) => member.id));
  const options = (list: User[], placeholder: string) => [
    { value: '', label: placeholder },
    ...list.map((user) => ({
      value: user.id,
      label: user.team ? `${user.name} (${user.team.name})` : user.name,
    })),
  ];
  const active = users.filter((user) => !user.isAnonymized);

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
      <ErrorAlert errors={[rename.error, managers.error, add.error, remove.error]} />

      <h3 className="text-sm font-medium">Gerentes</h3>
      <ul aria-label={`Gerentes de ${team.name}`} className="flex flex-col gap-1 text-sm">
        {team.managers.map((manager) => (
          <li key={manager.id} className="flex items-center justify-between gap-2">
            <span className="min-w-0 break-words">{manager.name}</span>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              aria-label={`Remover gerente ${manager.name}`}
              onClick={() => {
                managers.mutate(managerIds.filter((id) => id !== manager.id));
              }}
            >
              Remover
            </Button>
          </li>
        ))}
      </ul>
      <SelectField
        id={`gerente-${team.id}`}
        label={`Adicionar gerente a ${team.name}`}
        value=""
        disabled={busy}
        options={options(
          active.filter((user) => user.role === 'manager' && !managerIds.includes(user.id)),
          'Escolha…',
        )}
        onChange={(event) => {
          managers.mutate([...managerIds, event.target.value]);
        }}
      />

      <h3 className="text-sm font-medium">Colaboradores</h3>
      {team.members.length === 0 && (
        <p className="text-sm text-muted-foreground">Nenhum colaborador.</p>
      )}
      <ul aria-label={`Colaboradores de ${team.name}`} className="flex flex-col gap-1 text-sm">
        {team.members.map((member) => (
          <li key={member.id} className="flex items-center justify-between gap-2">
            <span className="min-w-0 break-words">{member.name}</span>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              aria-label={`Remover ${member.name}`}
              onClick={() => {
                remove.mutate(member.id);
              }}
            >
              Remover
            </Button>
          </li>
        ))}
      </ul>
      <SelectField
        id={`membro-${team.id}`}
        label={`Adicionar ou mover colaborador para ${team.name}`}
        value=""
        disabled={busy}
        options={options(
          active.filter((user) => user.role === 'collaborator' && !memberIds.has(user.id)),
          'Escolha…',
        )}
        onChange={(event) => {
          add.mutate(event.target.value);
        }}
      />
    </Section>
  );
}
