import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Section } from '@/components/shared/Page';
import { SelectField } from '@/components/shared/SelectField';
import { Button } from '@/components/ui/button';
import { userKeys } from '@/features/users/queries';
import { clearErrors, useAction } from '@/lib/use-action';
import { addMember, renameTeam, sendManagerRequest } from '../api';
import { teamCounts } from '../labels';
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

/** UC25, UC26 e UC28: uma equipe por vez, com cada assunto no seu cartão. */
export function ManagerTeamDetail({ team, teamless, managers }: Props) {
  const { register, handleSubmit, formState, reset, setFocus } = useForm<{ name: string }>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: team.name },
  });
  const [editing, setEditing] = useState(false);
  const [memberId, setMemberId] = useState('');
  const [toManagerId, setToManagerId] = useState('');
  const [type, setType] = useState<'join' | 'handover'>('join');
  const rename = useAction((value: string) => renameTeam(team.id, value), CHANGED);
  const add = useAction((userId: string) => addMember(team.id, userId), CHANGED);
  const send = useAction(sendManagerRequest, [teamKeys.managerRequests], 'Pedido enviado.');
  const clear = () => {
    clearErrors(rename, add, send);
  };
  // O lápis leva o cursor direto para o nome, e ao fechar a edição o foco volta para ele.
  const pencil = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (editing) setFocus('name');
    else if (wasEditing.current) pencil.current?.focus();
    wasEditing.current = editing;
  }, [editing, setFocus]);
  const stopEditing = () => {
    reset();
    rename.reset();
    setEditing(false);
  };
  // Quem já gerencia a equipe não pode ser integrado de novo; passar a equipe para ele, pode.
  const current = new Set(team.managerIds);
  const recipients = managers.filter((manager) => type === 'handover' || !current.has(manager.id));
  const recipient = recipients.some((manager) => manager.id === toManagerId) ? toManagerId : '';

  return (
    <section aria-label={team.name} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        {editing ? (
          <form
            noValidate
            className="flex max-w-md flex-wrap items-end gap-2"
            onSubmit={(event) =>
              void handleSubmit((values) => {
                clear();
                rename.mutate(values.name, {
                  onSuccess: () => {
                    setEditing(false);
                  },
                });
              })(event)
            }
            onKeyDown={(event) => {
              if (event.key === 'Escape') stopEditing();
            }}
          >
            <div className="min-w-0 flex-1">
              <Field
                id="nome-equipe"
                label="Nome da equipe"
                error={formState.errors.name?.message}
                {...register('name')}
              />
            </div>
            <Button type="submit" disabled={!formState.isDirty || rename.isPending}>
              Salvar
            </Button>
            <Button type="button" variant="ghost" onClick={stopEditing}>
              Cancelar
            </Button>
          </form>
        ) : (
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold wrap-anywhere">{team.name}</h2>
            <Button
              ref={pencil}
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Editar nome da equipe"
              onClick={() => {
                reset({ name: team.name });
                setEditing(true);
              }}
            >
              <Pencil aria-hidden="true" />
            </Button>
          </div>
        )}
        <ErrorAlert errors={[rename.error]} />
        <p className="text-sm text-muted-foreground">{teamCounts(team)}</p>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Section title="Colaboradores">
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
            <div className="min-w-0 flex-1">
              <SelectField
                id="adicionar-colaborador"
                labelClassName="font-light"
                label="Adicionar colaborador sem equipe"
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
            </div>
            <Button type="submit" variant="outline" disabled={!memberId || add.isPending}>
              Adicionar
            </Button>
          </form>
          <ErrorAlert errors={[add.error]} />
          <TeamPeople
            teamId={team.id}
            kind="members"
            label={`Colaboradores de ${team.name}`}
            empty="Nenhum colaborador."
          >
            {(member) => (
              <span className="flex min-w-0 flex-col text-sm wrap-anywhere">
                {member.name}
                <span className="text-muted-foreground">{member.email}</span>
              </span>
            )}
          </TeamPeople>
        </Section>

        <Section title="Gerentes">
          <TeamPeople
            teamId={team.id}
            kind="managers"
            label={`Gerentes de ${team.name}`}
            empty="Nenhum gerente."
          >
            {(manager) => <span className="text-sm wrap-anywhere">{manager.name}</span>}
          </TeamPeople>
          <form
            className="flex flex-col gap-7.5 border-t pt-4"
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
            <h3 className="text-sm font-medium">Passar ou integrar gerente</h3>
            <SelectField
              id="tipo-pedido"
              label="O que fazer"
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
              id="destino-pedido"
              label="Gerente que recebe o pedido"
              value={recipient}
              options={[
                { value: '', label: 'Escolha…' },
                ...recipients.map((manager) => ({ value: manager.id, label: manager.name })),
              ]}
              onChange={(event) => {
                setToManagerId(event.target.value);
              }}
            />
            <Button
              type="submit"
              variant="outline"
              className="self-start"
              disabled={!recipient || send.isPending}
            >
              Enviar pedido
            </Button>
            <ErrorAlert errors={[send.error]} />
          </form>
        </Section>
      </div>
    </section>
  );
}
