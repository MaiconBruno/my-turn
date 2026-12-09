import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Page, Section } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { authKeys } from '@/features/auth/queries';
import { ownPasswordSchema, type OwnPasswordValues } from '@/features/auth/schemas';
import { ROLE_LABELS } from '@/features/auth/labels';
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
      {!profile.data && !profile.error && <p className="text-muted-foreground">Carregando…</p>}
      {profile.data && (
        <>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">E-mail</dt>
            <dd className="break-all">{profile.data.email}</dd>
            <dt className="text-muted-foreground">Nível</dt>
            <dd>{ROLE_LABELS[profile.data.role]}</dd>
            <dt className="text-muted-foreground">Equipe</dt>
            <dd>{profile.data.teamName ?? 'Sem equipe'}</dd>
          </dl>
          <NameForm profile={profile.data} />
          <PasswordForm />
        </>
      )}
    </Page>
  );
}

function NameForm({ profile }: { profile: Profile }) {
  const rename = useAction(renameProfile, [profileKeys.me, authKeys.session]);
  const { register, handleSubmit, formState } = useForm<NameValues>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: profile.name },
  });

  return (
    <Section title="Nome">
      <form
        noValidate
        className="flex flex-col gap-3"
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
        {rename.isSuccess && <p role="status">Nome salvo.</p>}
        <Button type="submit" className="self-start" disabled={rename.isPending}>
          Salvar nome
        </Button>
      </form>
    </Section>
  );
}

function PasswordForm() {
  const change = useAction(changeOwnPassword, []);
  const { register, handleSubmit, formState, reset } = useForm<OwnPasswordValues>({
    resolver: zodResolver(ownPasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmation: '' },
  });

  return (
    <Section title="Senha">
      <form
        noValidate
        className="flex flex-col gap-3"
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
        {change.isSuccess && <p role="status">Senha alterada.</p>}
        <Button type="submit" className="self-start" disabled={change.isPending}>
          Alterar senha
        </Button>
      </form>
    </Section>
  );
}
