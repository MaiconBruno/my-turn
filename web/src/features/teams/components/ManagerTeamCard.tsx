import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Section } from '@/components/shared/Page';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { userKeys } from '@/features/users/queries';
import { clearErrors, useAction } from '@/lib/use-action';
import { addMember, renameTeam, sendManagerRequest } from '../api';
import { teamKeys } from '../queries';
import { teamSchema } from '../schemas';
import type { Named, TeamSummary } from '../types';
import { TeamPeople } from './TeamPeople';

const CHANGED = [teamKeys.all, userKeys.all];
const nameSchema = teamSchema.pick({ name: true });

interface Props {
  team: TeamSummary;
  /** Colaboradores sem equipe: os únicos que o gerente traz direto (RF52). */
  teamless: (Named & { isBlocked: boolean })[];
  managers: Named[];
}

export function ManagerTeamCard({ team, teamless, managers }: Props) {
  const { register, handleSubmit, formState } = useForm<{ name: string }>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: team.name },
  });
  const [memberId, setMemberId] = useState('');
  const [toManagerId, setToManagerId] = useState('');
  const [type, setType] = useState<'join' | 'handover'>('join');
  const rename = useAction((value: string) => renameTeam(team.id, value), CHANGED);
  const add = useAction((userId: string) => addMember(team.id, userId), CHANGED);
  const send = useAction(sendManagerRequest, [teamKeys.managerRequests]);
  const clear = () => {
    clearErrors(rename, add, send);
  };
  // Quem já gerencia a equipe não pode ser integrado de novo; passar a equipe para ele, pode.
  const current = new Set(team.managerIds);
  const recipients = managers.filter((manager) => type === 'handover' || !current.has(manager.id));
  const recipient = recipients.some((manager) => manager.id === toManagerId) ? toManagerId : '';

  return (
    <Section title={team.name}>
      {/* 30 px entre os blocos; o título fica junto do que ele nomeia. */}
      <div className="flex flex-col gap-7.5">
        <form
          noValidate
          className="flex items-end gap-2"
          onSubmit={(event) =>
            void handleSubmit((values) => {
              clear();
              rename.mutate(values.name);
            })(event)
          }
        >
          <Field
            id={`nome-${team.id}`}
            label={`Nome de ${team.name}`}
            error={formState.errors.name?.message}
            {...register('name')}
          />
          <Button type="submit" variant="outline" disabled={!formState.isDirty || rename.isPending}>
            Renomear
          </Button>
        </form>
        <ErrorAlert errors={[rename.error, add.error, send.error]} />

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Gerentes</h3>
          <TeamPeople
            teamId={team.id}
            kind="managers"
            label={`Gerentes de ${team.name}`}
            empty="Nenhum gerente."
          >
            {(manager) => <span className="text-sm wrap-anywhere">{manager.name}</span>}
          </TeamPeople>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Colaboradores</h3>
          <TeamPeople
            teamId={team.id}
            kind="members"
            label={`Colaboradores de ${team.name}`}
            empty="Nenhum colaborador."
          >
            {(member) => (
              <span className="text-sm wrap-anywhere">
                {member.name} <span className="text-muted-foreground">{member.email}</span>
              </span>
            )}
          </TeamPeople>
        </div>

        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            clear();
            add.mutate(memberId, {
              onSuccess: () => {
                setMemberId('');
              },
            });
          }}
        >
          <SelectField
            id={`membro-${team.id}`}
            labelClassName="font-light"
            label={`Adicionar colaborador sem equipe a ${team.name}`}
            value={memberId}
            options={[
              { value: '', label: 'Escolha…' },
              ...teamless
                .filter((user) => !user.isBlocked)
                .map((user) => ({ value: user.id, label: user.name })),
            ]}
            onChange={(event) => {
              setMemberId(event.target.value);
            }}
          />
          <Button type="submit" variant="outline" disabled={!memberId || add.isPending}>
            Adicionar
          </Button>
        </form>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">Passar ou integrar gerente</h3>
          <form
            className="grid items-end gap-7.5 sm:grid-cols-3"
            onSubmit={(event) => {
              event.preventDefault();
              clear();
              send.mutate(
                { teamId: team.id, toManagerId: recipient, type },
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
              value={recipient}
              options={[
                { value: '', label: 'Escolha…' },
                ...recipients.map((manager) => ({ value: manager.id, label: manager.name })),
              ]}
              onChange={(event) => {
                setToManagerId(event.target.value);
              }}
            />
            <Button type="submit" variant="outline" disabled={!recipient || send.isPending}>
              Enviar pedido
            </Button>
          </form>
        </div>
      </div>
    </Section>
  );
}
