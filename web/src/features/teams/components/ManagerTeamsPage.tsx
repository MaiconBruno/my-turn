import { Loading } from '@/components/shared/Loading';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Users } from 'lucide-react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Page, Section } from '@/components/shared/Page';
import { Pager } from '@/components/shared/Pager';
import { QueryList } from '@/components/shared/QueryList';
import { Button } from '@/components/ui/button';
import { userKeys, useUserOptions } from '@/features/users/queries';
import { useAction } from '@/lib/use-action';
import { createTeam } from '../api';
import {
  teamKeys,
  useManagerCandidates,
  useSentManagerRequests,
  useTeam,
  useTeamOptions,
  useTeams,
} from '../queries';
import { teamSchema } from '../schemas';
import { teamCounts } from '../labels';
import { ManagerTeamDetail } from './ManagerTeamDetail';
import { Transfers } from './Transfers';

const nameSchema = teamSchema.pick({ name: true });

/** UC25, UC28, UC26, UC07 e UC32 do ponto de vista do gerente. */
interface Props {
  /** Equipe aberta; sem ela, a tela lista as equipes. */
  teamId?: string;
  onTeamSelect: (teamId?: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  transfersPage: number;
  onTransfersPageChange: (page: number) => void;
  requestsPage: number;
  onRequestsPageChange: (page: number) => void;
}

export function ManagerTeamsPage({
  teamId,
  onTeamSelect,
  page,
  onPageChange,
  transfersPage,
  onTransfersPageChange,
  requestsPage,
  onRequestsPageChange,
}: Props) {
  const teams = useTeams(page);
  const opened = useTeam(teamId);
  const teamOptions = useTeamOptions();
  const teamless = useUserOptions('none');
  const managers = useManagerCandidates();
  const requests = useSentManagerRequests(requestsPage);
  const create = useAction(createTeam, [teamKeys.all, userKeys.all]);
  const { register, handleSubmit, reset, formState } = useForm<{ name: string }>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: '' },
  });

  if (teamId) {
    return (
      <Page title="Equipes">
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => {
            onTeamSelect(undefined);
          }}
        >
          ‹ Voltar às equipes
        </Button>
        <ErrorAlert errors={[opened.error, teamless.error, managers.error]} />
        {opened.data && !opened.error && (
          <ManagerTeamDetail
            key={`${opened.data.id}-${opened.data.name}`}
            team={opened.data}
            teamless={teamless.data ?? []}
            managers={managers.data ?? []}
          />
        )}
        {opened.isPending && <Loading />}
      </Page>
    );
  }

  return (
    <Page title="Equipes">
      <Section title="Nova equipe">
        <form
          noValidate
          className="grid items-end gap-7.5 sm:grid-cols-2"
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
        <ErrorAlert errors={[create.error]} />
      </Section>
      <Section title="Minhas equipes">
        <ErrorAlert errors={[teams.error]} />
        {!teams.data && !teams.error && <Loading />}
        {teams.data?.total === 0 && (
          <p className="text-muted-foreground">Você ainda não gerencia nenhuma equipe.</p>
        )}
        {teams.data && teams.data.total > 0 && (
          <ul aria-label="Equipes" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teams.data.items.map((team) => (
              <li key={team.id}>
                <Button
                  variant="outline"
                  className="h-auto w-full justify-start gap-4 p-5 text-left whitespace-normal"
                  onClick={() => {
                    onTeamSelect(team.id);
                  }}
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Users aria-hidden="true" className="size-6" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <strong className="text-base wrap-anywhere">{team.name}</strong>
                    <span className="text-sm font-normal text-muted-foreground">
                      {teamCounts(team)}
                    </span>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        )}
        <Pager
          label="Equipes"
          page={page}
          data={teams.data}
          onPageChange={onPageChange}
          stale={teams.isPlaceholderData}
        />
      </Section>
      <Transfers
        teams={teamOptions.data}
        page={transfersPage}
        onPageChange={onTransfersPageChange}
      />
      <Section title="Pedidos de passagem e integração enviados">
        <QueryList
          label="Pedidos de passagem e integração enviados"
          query={requests}
          items={requests.data?.items}
          empty="Nenhum pedido aguardando resposta."
          pagination={{
            page: requestsPage,
            data: requests.data,
            onPageChange: onRequestsPageChange,
          }}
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
