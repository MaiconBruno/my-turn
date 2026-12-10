import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { userKeys, useUserOptions } from '@/features/users/queries';
import { useAction } from '@/lib/use-action';
import { createTeam } from '../api';
import { teamKeys, useTeam, useTeams } from '../queries';
import { teamSchema, type TeamValues } from '../schemas';
import { TeamCard } from './TeamCard';

interface Props {
  page: number;
  onPageChange: (page: number) => void;
  teamId?: string;
  onTeamSelect: (teamId: string) => void;
}

/** UC25, UC28: lista de equipes e o detalhe da escolhida (a primeira, sem escolha na URL). */
export function TeamsPage({ page, onPageChange, teamId, onTeamSelect }: Props) {
  const teams = useTeams(page);
  const users = useUserOptions();
  const selected = teamId ?? teams.data?.items[0]?.id;
  const team = useTeam(selected);
  const create = useAction(
    ({ name, managerId }: TeamValues) => createTeam({ name, managerIds: [managerId] }),
    [teamKeys.all, userKeys.all],
  );
  const { register, handleSubmit, reset, formState } = useForm<TeamValues>({
    resolver: zodResolver(teamSchema),
    defaultValues: { name: '', managerId: '' },
  });
  const managers = (users.data ?? []).filter((u) => u.role === 'manager' && !u.isAnonymized);

  return (
    <Page title="Equipes">
      <Section title="Nova equipe">
        <form
          noValidate
          className="grid items-end gap-x-3 gap-y-7.5 sm:grid-cols-3"
          onSubmit={(event) =>
            void handleSubmit((values) => {
              create.mutate(values, {
                onSuccess: () => {
                  reset();
                },
              });
            })(event)
          }
        >
          <Field
            id="name"
            label="Nome da equipe"
            error={formState.errors.name?.message}
            {...register('name')}
          />
          <SelectField
            id="managerId"
            label="Gerente"
            error={formState.errors.managerId?.message}
            options={[
              { value: '', label: 'Escolha…' },
              ...managers.map((user) => ({ value: user.id, label: user.name })),
            ]}
            {...register('managerId')}
          />
          <Button type="submit" disabled={create.isPending}>
            Criar equipe
          </Button>
        </form>
      </Section>
      <ErrorAlert errors={[create.error, users.error, team.error]} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <Section title="Equipes">
          <QueryList
            label="Equipes"
            query={teams}
            items={teams.data?.items}
            empty="Nenhuma equipe. Crie a primeira acima."
            pagination={{ page, data: teams.data, onPageChange }}
          >
            {(one) => (
              <Button
                variant={one.id === selected ? 'secondary' : 'ghost'}
                className="h-auto w-full flex-col items-start gap-0 py-2 text-left whitespace-normal"
                aria-pressed={one.id === selected}
                onClick={() => {
                  onTeamSelect(one.id);
                }}
              >
                <strong className="wrap-anywhere">{one.name}</strong>
                <span className="text-xs font-normal opacity-75">
                  {one.managerIds.length} gerente(s) · {one.memberCount} colaborador(es)
                </span>
              </Button>
            )}
          </QueryList>
        </Section>
        {team.data && (
          <TeamCard
            key={`${team.data.id}-${team.data.name}`}
            team={team.data}
            users={users.data ?? []}
          />
        )}
      </div>
    </Page>
  );
}
