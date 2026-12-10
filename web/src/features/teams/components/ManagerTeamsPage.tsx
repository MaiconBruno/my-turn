import { Loading } from '@/components/shared/Loading';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { Button } from '@/components/ui/button';
import { userKeys, useUsers } from '@/features/users/queries';
import { useAction } from '@/lib/use-action';
import { createTeam } from '../api';
import { teamKeys, useManagerCandidates, useSentManagerRequests, useTeams } from '../queries';
import { teamSchema } from '../schemas';
import { ManagerTeamCard } from './ManagerTeamCard';
import { Transfers } from './Transfers';

const nameSchema = teamSchema.pick({ name: true });

/** UC25, UC28, UC26, UC07 e UC32 do ponto de vista do gerente. */
export function ManagerTeamsPage() {
  const teams = useTeams();
  const teamless = useUsers('none');
  const managers = useManagerCandidates();
  const requests = useSentManagerRequests();
  const create = useAction(createTeam, [teamKeys.all, userKeys.all]);
  const { register, handleSubmit, reset, formState } = useForm<{ name: string }>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: '' },
  });

  return (
    <Page title="Equipes">
      <Section title="Nova equipe">
        <form
          noValidate
          className="grid items-end gap-3 sm:grid-cols-2"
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
          <Button type="submit" disabled={create.isPending}>
            Criar equipe
          </Button>
        </form>
      </Section>
      <ErrorAlert errors={[create.error, teams.error, teamless.error, managers.error]} />
      {(!teams.data || teams.data.length === 0) && !teams.error && (
        <Section title="Equipes">
          {teams.data ? (
            <p className="text-muted-foreground">Você ainda não gerencia nenhuma equipe.</p>
          ) : (
            <Loading />
          )}
        </Section>
      )}
      {teams.data?.map((team) => (
        <ManagerTeamCard
          key={`${team.id}-${team.name}`}
          team={team}
          teamless={teamless.data ?? []}
          managers={managers.data ?? []}
        />
      ))}
      <Transfers teams={teams.data} />
      <Section title="Pedidos de passagem e integração enviados">
        <QueryList
          label="Pedidos de passagem e integração enviados"
          query={requests}
          items={requests.data}
          empty="Nenhum pedido aguardando resposta."
        >
          {(one) => (
            <span className="text-sm">
              <strong>{one.teamName}</strong>:{' '}
              {one.type === 'handover' ? 'passar a equipe para' : 'integrar'} {one.toManagerName},
              aguardando aceite
            </span>
          )}
        </QueryList>
      </Section>
    </Page>
  );
}
