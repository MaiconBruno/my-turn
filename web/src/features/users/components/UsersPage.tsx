import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { ImpactConfirm } from '@/components/shared/ImpactConfirm';
import { Page } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { sessionQuery } from '@/features/auth/queries';
import { fetchTeams } from '@/features/teams/api';
import { teamKeys } from '@/features/teams/queries';
import { useAction } from '@/lib/use-action';
import { applyImpact, changeRole, previewImpact, unblockUser } from '../api';
import { userKeys, useUsers } from '../queries';
import { ROLE_LABELS } from '../schemas';
import type { Role, User } from '../types';
import { Invitations } from './Invitations';

const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));
const WARNINGS = {
  block: 'As reservas futuras são canceladas e as participações, removidas.',
  anonymize:
    'Nome e e-mail são apagados e a conta fica bloqueada para sempre. Não dá para desfazer.',
};
const TITLES = { block: 'Bloquear', anonymize: 'Anonimizar' };

interface Props {
  teamId?: string;
  onTeamChange: (teamId?: string) => void;
}

/** UC27, UC04, UC05, UC34 e convites (UC02, UC31). */
export function UsersPage({ teamId, onTeamChange }: Props) {
  const { data: me } = useSuspenseQuery(sessionQuery);
  const users = useUsers(teamId);
  const teams = useQuery({ queryKey: teamKeys.all, queryFn: fetchTeams });
  const [pending, setPending] = useState<{ user: User; action: 'block' | 'anonymize' }>();
  const role = useAction(
    (input: { id: string; role: Role }) => changeRole(input.id, input.role),
    [userKeys.all, teamKeys.all],
  );
  const unblock = useAction(unblockUser, [userKeys.all]);
  const teamList = teams.data ?? [];

  return (
    <Page title="Usuários">
      <Invitations teams={teamList} />
      <SelectField
        id="filtro-equipe"
        label="Filtrar por equipe"
        value={teamId ?? ''}
        onChange={(event) => {
          onTeamChange(event.target.value || undefined);
        }}
        options={[
          { value: '', label: 'Todas' },
          { value: 'none', label: 'Sem equipe' },
          ...teamList.map((team) => ({ value: team.id, label: team.name })),
        ]}
      />
      <ErrorAlert errors={[role.error, unblock.error, teams.error]} />
      {pending && (
        <ImpactConfirm
          key={`${pending.action}-${pending.user.id}`}
          title={`${TITLES[pending.action]} ${pending.user.name}?`}
          description={WARNINGS[pending.action]}
          preview={previewImpact(pending.user.id, pending.action)}
          execute={applyImpact(pending.user.id, pending.action)}
          invalidates={[userKeys.all, teamKeys.all]}
          onClose={() => {
            setPending(undefined);
          }}
        />
      )}
      <QueryList
        label="Usuários"
        query={users}
        items={users.data}
        empty="Nenhum usuário neste filtro."
      >
        {(user) => (
          <>
            <span className="flex flex-col text-sm">
              <strong>{user.name}</strong>
              {!user.isAnonymized && <span>{user.email}</span>}
              <span className="text-muted-foreground">
                {[user.team?.name, ...user.managedTeams.map((team) => `gerencia ${team.name}`)]
                  .filter(Boolean)
                  .join(', ') || 'Sem equipe'}
                {user.isBlocked && ' · bloqueado'}
              </span>
            </span>
            {user.id !== me?.id && !user.isAnonymized && (
              <span className="flex flex-wrap items-end gap-2">
                <SelectField
                  id={`nivel-${user.id}`}
                  label={`Nível de ${user.name}`}
                  value={user.role}
                  options={ROLE_OPTIONS}
                  onChange={(event) => {
                    role.mutate({ id: user.id, role: event.target.value as Role });
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (user.isBlocked) unblock.mutate(user.id);
                    else setPending({ user, action: 'block' });
                  }}
                >
                  {user.isBlocked ? 'Desbloquear' : 'Bloquear'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPending({ user, action: 'anonymize' });
                  }}
                >
                  Anonimizar
                </Button>
              </span>
            )}
          </>
        )}
      </QueryList>
    </Page>
  );
}
