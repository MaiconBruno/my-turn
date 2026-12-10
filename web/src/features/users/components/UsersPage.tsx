import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { ImpactConfirm } from '@/components/shared/ImpactConfirm';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { useIsManager } from '@/features/auth/queries';
import { teamKeys, useTeamOptions } from '@/features/teams/queries';
import { useAction } from '@/lib/use-action';
import { applyImpact, changeRole, previewImpact, unblockUser } from '../api';
import { userKeys, useUsers } from '../queries';
import { ROLE_LABELS } from '../schemas';
import type { Role, User } from '../types';
import { Invitations } from './Invitations';

/** Sem "Administrador": ele é um só (RF07). */
const ROLE_OPTIONS = (['manager', 'collaborator'] as const).map((value) => ({
  value,
  label: ROLE_LABELS[value],
}));
const WARNINGS = {
  block: 'As reservas futuras são canceladas e as participações, removidas.',
  anonymize:
    'Nome e e-mail são apagados, a conta fica bloqueada para sempre e os convites que a pessoa enviou e ninguém aceitou são cancelados. Não dá para desfazer.',
};
const TITLES = { block: 'Bloquear', anonymize: 'Anonimizar' };

interface Props {
  page: number;
  onPageChange: (page: number) => void;
  invitationsPage: number;
  onInvitationsPageChange: (page: number) => void;
  teamId?: string;
  onTeamChange: (teamId?: string) => void;
}

/** UC27 e convites (UC02, UC31). Nível, bloqueio e anonimização (UC04, UC05, UC34) só do admin. */
export function UsersPage({
  teamId,
  onTeamChange,
  page,
  onPageChange,
  invitationsPage,
  onInvitationsPageChange,
}: Props) {
  const isManager = useIsManager();
  const users = useUsers(teamId, page);
  const teams = useTeamOptions();
  const [pending, setPending] = useState<{ user: User; action: 'block' | 'anonymize' }>();
  const role = useAction(
    (input: { id: string; role: Role }) => changeRole(input.id, input.role),
    [userKeys.all, teamKeys.all],
  );
  const unblock = useAction(unblockUser, [userKeys.all]);
  const teamList = teams.data ?? [];

  return (
    <Page title="Usuários">
      <Invitations teams={teamList} page={invitationsPage} onPageChange={onInvitationsPageChange} />
      {pending && (
        <ImpactConfirm
          key={`${pending.action}-${pending.user.id}`}
          title={`${TITLES[pending.action]} ${pending.user.name}?`}
          description={WARNINGS[pending.action]}
          preview={previewImpact(pending.user.id, pending.action)}
          execute={applyImpact(pending.user.id, pending.action)}
          invalidates={[userKeys.all, userKeys.invitations, teamKeys.all]}
          onClose={() => {
            setPending(undefined);
          }}
        />
      )}
      <Section title="Lista de usuários">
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
        <QueryList
          label="Usuários"
          query={users}
          items={users.data?.items}
          empty="Nenhum usuário neste filtro."
          pagination={{ page, data: users.data, onPageChange }}
        >
          {(user) => (
            <>
              <span className="flex min-w-0 flex-col text-sm wrap-anywhere">
                <strong>{user.name}</strong>
                {!user.isAnonymized && <span>{user.email}</span>}
                <span className="text-muted-foreground">
                  {[user.team?.name, ...user.managedTeams.map((team) => `gerencia ${team.name}`)]
                    .filter(Boolean)
                    .join(', ') || 'Sem equipe'}
                  {user.isBlocked && ' · bloqueado'}
                </span>
              </span>
              {!isManager && user.role !== 'admin' && !user.isAnonymized && (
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
      </Section>
    </Page>
  );
}
