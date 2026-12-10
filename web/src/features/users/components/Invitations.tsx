import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { useIsManager } from '@/features/auth/queries';
import { formatDateTime } from '@/lib/date';
import { useAction } from '@/lib/use-action';
import { cancelInvitation, invite, resendInvitation } from '../api';
import { useInvitations, userKeys } from '../queries';
import { inviteSchema, managerInviteSchema, ROLE_LABELS, type InviteValues } from '../schemas';
import type { Named } from '../types';

/** O gerente convida colaboradores para uma equipe dele (RF04). */
export function Invitations({
  teams,
  page,
  onPageChange,
}: {
  teams: Named[];
  page: number;
  onPageChange: (page: number) => void;
}) {
  const isManager = useIsManager();
  const invitations = useInvitations(page);
  const send = useAction(invite, [userKeys.invitations]);
  const resend = useAction(resendInvitation, [userKeys.invitations]);
  const cancel = useAction(cancelInvitation, [userKeys.invitations]);
  const { register, handleSubmit, reset, formState } = useForm<InviteValues>({
    resolver: zodResolver(isManager ? managerInviteSchema : inviteSchema),
    defaultValues: { email: '', role: 'collaborator', teamId: '' },
  });
  const sent = send.data ?? resend.data;

  return (
    <Section title="Convites">
      <form
        noValidate
        className="grid items-end gap-x-3 gap-y-7.5 sm:grid-cols-4"
        onSubmit={(event) =>
          void handleSubmit((values) => {
            resend.reset();
            send.mutate(values, {
              onSuccess: () => {
                reset();
              },
            });
          })(event)
        }
      >
        <Field
          id="email"
          label="E-mail do convidado"
          type="email"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        {!isManager && (
          <SelectField
            id="role"
            label="Nível"
            options={[
              { value: 'collaborator', label: ROLE_LABELS.collaborator },
              { value: 'manager', label: ROLE_LABELS.manager },
            ]}
            {...register('role')}
          />
        )}
        <SelectField
          id="teamId"
          label="Equipe do convidado"
          error={formState.errors.teamId?.message}
          options={[
            { value: '', label: isManager ? 'Escolha…' : 'Sem equipe' },
            ...teams.map((team) => ({ value: team.id, label: team.name })),
          ]}
          {...register('teamId')}
        />
        <Button type="submit" disabled={send.isPending}>
          Enviar convite
        </Button>
      </form>
      <ErrorAlert errors={[send.error, resend.error, cancel.error]} />
      {sent && (
        <p role="status" className="text-sm">
          {sent.emailSent
            ? 'Convite enviado.'
            : 'Convite gravado, mas o e-mail não saiu. Use "Reenviar".'}
        </p>
      )}
      <QueryList
        label="Convites pendentes"
        query={invitations}
        items={invitations.data?.items}
        empty="Nenhum convite pendente."
        pagination={{ page, data: invitations.data, onPageChange }}
      >
        {(one) => (
          <>
            <span className="min-w-0 text-sm wrap-anywhere">
              {one.email} · {ROLE_LABELS[one.role]}
              {one.teamName && ` · ${one.teamName}`} ·{' '}
              {one.isExpired ? 'vencido' : `vale até ${formatDateTime(one.expiresAt)}`}
            </span>
            <span className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={resend.isPending}
                onClick={() => {
                  send.reset();
                  resend.mutate(one.id);
                }}
              >
                Reenviar
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={cancel.isPending}
                onClick={() => {
                  cancel.mutate(one.id);
                }}
              >
                Cancelar convite
              </Button>
            </span>
          </>
        )}
      </QueryList>
    </Section>
  );
}
