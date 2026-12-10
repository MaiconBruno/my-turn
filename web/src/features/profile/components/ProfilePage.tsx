import { Loading } from '@/components/shared/Loading';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from 'cn';
import { Mail, Users, type LucideIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { BentoCard, BENTO_GRID_GAP } from '@/components/shared/bento/BentoCard';
import { Page, Section } from '@/components/shared/Page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { authKeys } from '@/features/auth/queries';
import { ownPasswordSchema, type OwnPasswordValues } from '@/features/auth/schemas';
import { ROLE_LABELS } from '@/features/auth/labels';
import { initials } from '@/lib/initials';
import { useAction } from '@/lib/use-action';
import { changeOwnPassword, renameProfile } from '../api';
import { profileKeys, useProfile } from '../queries';
import { nameSchema, type NameValues } from '../schemas';
import type { Profile } from '../types';

/** UC33, RF66: cada pessoa altera o próprio nome e a própria senha. */
export function ProfilePage() {
  const profile = useProfile();
  return (
    <Page title="Meu perfil">
      <ErrorAlert errors={[profile.error]} />
      {!profile.data && !profile.error && <Loading />}
      {profile.data && (
        <>
          <Identity profile={profile.data} />
          <div className={cn('grid items-start lg:grid-cols-2', BENTO_GRID_GAP)}>
            <NameForm profile={profile.data} />
            <PasswordForm />
          </div>
        </>
      )}
    </Page>
  );
}

/** Quem é a pessoa: o que ela vê, mas não altera aqui, além do próprio nome. */
function Identity({ profile }: { profile: Profile }) {
  const facts: { icon: LucideIcon; label: string; value: string }[] = [
    { icon: Mail, label: 'E-mail', value: profile.email },
    { icon: Users, label: 'Equipe', value: profile.teamName ?? 'Sem equipe' },
  ];
  return (
    <BentoCard title="Conta" surface="highlight">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <span
          aria-hidden="true"
          className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground"
        >
          {initials(profile.name)}
        </span>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="min-w-0 text-xl wrap-anywhere">{profile.name}</strong>
            <Badge variant="secondary">{ROLE_LABELS[profile.role]}</Badge>
          </div>
          <dl className="flex flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:gap-x-6">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex min-w-0 items-center gap-2">
                <dt>
                  <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
                  <span className="sr-only">{label}</span>
                </dt>
                <dd className="min-w-0 wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </BentoCard>
  );
}

function NameForm({ profile }: { profile: Profile }) {
  const rename = useAction(renameProfile, [profileKeys.me, authKeys.session], 'Nome salvo.');
  const { register, handleSubmit, formState } = useForm<NameValues>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: profile.name },
  });

  return (
    <Section title="Nome">
      <form
        noValidate
        className="flex flex-col gap-7.5"
        onSubmit={(event) =>
          void handleSubmit(({ name }) => {
            rename.mutate(name);
          })(event)
        }
      >
        <Field
          id="name"
          label="Seu nome"
          autoComplete="name"
          error={formState.errors.name?.message}
          {...register('name')}
        />
        <ErrorAlert errors={[rename.error]} />
        <Button type="submit" className="self-end" disabled={rename.isPending}>
          Salvar nome
        </Button>
      </form>
    </Section>
  );
}

function PasswordForm() {
  const change = useAction(changeOwnPassword, [], 'Senha alterada.');
  const { register, handleSubmit, formState, reset } = useForm<OwnPasswordValues>({
    resolver: zodResolver(ownPasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmation: '' },
  });

  return (
    <Section title="Senha">
      <form
        noValidate
        className="flex flex-col gap-7.5"
        onSubmit={(event) =>
          void handleSubmit(({ currentPassword, newPassword }) => {
            change.mutate(
              { currentPassword, newPassword },
              {
                onSuccess: () => {
                  reset();
                },
              },
            );
          })(event)
        }
      >
        <Field
          id="currentPassword"
          label="Senha atual"
          type="password"
          autoComplete="current-password"
          error={formState.errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <Field
          id="newPassword"
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          error={formState.errors.newPassword?.message}
          {...register('newPassword')}
        />
        <Field
          id="confirmation"
          label="Repita a nova senha"
          type="password"
          autoComplete="new-password"
          error={formState.errors.confirmation?.message}
          {...register('confirmation')}
        />
        <ErrorAlert errors={[change.error]} />
        <Button type="submit" className="self-end" disabled={change.isPending}>
          Alterar senha
        </Button>
      </form>
    </Section>
  );
}
