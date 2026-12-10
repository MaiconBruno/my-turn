import { Loading } from '@/components/shared/Loading';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Page, Section } from '@/components/shared/Page';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { userKeys, useUsers } from '@/features/users/queries';
import { useAction } from '@/lib/use-action';
import { createTeam } from '../api';
import { teamKeys, useTeams } from '../queries';
import { teamSchema, type TeamValues } from '../schemas';
import { TeamCard } from './TeamCard';

export function TeamsPage() {
  const teams = useTeams();
  const users = useUsers();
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
          className="grid items-end gap-3 sm:grid-cols-3"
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
      <ErrorAlert errors={[create.error, teams.error, users.error]} />
      {(!teams.data || teams.data.length === 0) && !teams.error && (
        <Section title="Equipes">
          {teams.data ? (
            <p className="text-muted-foreground">Nenhuma equipe. Crie a primeira acima.</p>
          ) : (
            <Loading />
          )}
        </Section>
      )}
      {teams.data?.map((team) => (
        <TeamCard key={`${team.id}-${team.name}`} team={team} users={users.data ?? []} />
      ))}
    </Page>
  );
}
