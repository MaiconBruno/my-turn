import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Section } from '@/components/shared/Page';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { userKeys } from '@/features/users/queries';
import type { UserOption } from '@/features/users/types';
import { useAction } from '@/lib/use-action';
import { addMember, removeMember, renameTeam, setManagers } from '../api';
import { teamKeys } from '../queries';
import type { TeamSummary } from '../types';
import { TeamPeople } from './TeamPeople';

const CHANGED = [teamKeys.all, userKeys.all];

/** UC25, UC28, UC06, RF10: o admin edita nome, gerentes e membros da equipe escolhida. */
export function TeamCard({ team, users }: { team: TeamSummary; users: UserOption[] }) {
  const [name, setName] = useState(team.name);
  const rename = useAction((value: string) => renameTeam(team.id, value), CHANGED);
  const managers = useAction((ids: string[]) => setManagers(team.id, ids), CHANGED);
  const add = useAction((userId: string) => addMember(team.id, userId), CHANGED);
  const remove = useAction((userId: string) => removeMember(team.id, userId), CHANGED);
  // Cada gravação parte da lista da tela: enquanto uma não volta, nenhuma outra sai.
  const busy = managers.isPending || add.isPending || remove.isPending;
  const options = (list: UserOption[]) => [
    { value: '', label: 'Escolha…' },
    ...list.map((user) => ({
      value: user.id,
      label: user.team ? `${user.name} (${user.team.name})` : user.name,
    })),
  ];
  const active = users.filter((user) => !user.isAnonymized);

  return (
    <Section title={team.name}>
      <div className="flex flex-col gap-7.5">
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

        <div className="grid gap-7.5 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-sm font-medium">Gerentes ({team.managerIds.length})</h3>
            <SelectField
              id={`gerente-${team.id}`}
              labelClassName="font-light"
              label={`Adicionar gerente a ${team.name}`}
              value=""
              disabled={busy}
              options={options(
                active.filter((u) => u.role === 'manager' && !team.managerIds.includes(u.id)),
              )}
              onChange={(event) => {
                managers.mutate([...team.managerIds, event.target.value]);
              }}
            />
            <TeamPeople
              teamId={team.id}
              kind="managers"
              label={`Gerentes de ${team.name}`}
              empty="Nenhum gerente."
            >
              {(manager) => (
                <>
                  <span className="min-w-0 text-sm break-words">{manager.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    aria-label={`Remover gerente ${manager.name}`}
                    onClick={() => {
                      managers.mutate(team.managerIds.filter((id) => id !== manager.id));
                    }}
                  >
                    Remover
                  </Button>
                </>
              )}
            </TeamPeople>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-sm font-medium">Colaboradores ({team.memberCount})</h3>
            <SelectField
              id={`membro-${team.id}`}
              labelClassName="font-light"
              label={`Adicionar ou mover colaborador para ${team.name}`}
              value=""
              disabled={busy}
              options={options(
                active.filter((u) => u.role === 'collaborator' && u.team?.id !== team.id),
              )}
              onChange={(event) => {
                add.mutate(event.target.value);
              }}
            />
            <TeamPeople
              teamId={team.id}
              kind="members"
              label={`Colaboradores de ${team.name}`}
              empty="Nenhum colaborador."
            >
              {(member) => (
                <>
                  <span className="flex min-w-0 flex-col text-sm wrap-anywhere">
                    {member.name}
                    <span className="text-muted-foreground">{member.email}</span>
                  </span>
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
                </>
              )}
            </TeamPeople>
          </div>
        </div>
      </div>
    </Section>
  );
}
