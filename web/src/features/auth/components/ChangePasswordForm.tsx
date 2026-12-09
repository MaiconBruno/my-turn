import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { errorMessage } from '@/lib/errors';
import { useChangeRequiredPassword, useLogout } from '../queries';
import { newPasswordSchema, type NewPasswordValues } from '../schemas';
import { AuthCard } from './AuthCard';
import { Field } from '@/components/shared/Field';

export function ChangePasswordForm() {
  const change = useChangeRequiredPassword();
  const logout = useLogout();
  const { register, handleSubmit, formState } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { newPassword: '', confirmation: '' },
  });

  return (
    <AuthCard title="Defina uma nova senha para continuar.">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) =>
          void handleSubmit(({ newPassword }) => {
            change.mutate(newPassword);
          })(event)
        }
      >
        {change.error && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage(change.error)}
          </p>
        )}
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
        <Button type="submit" disabled={change.isPending}>
          {change.isPending ? 'Salvando…' : 'Salvar senha'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            logout.mutate();
          }}
        >
          Sair
        </Button>
      </form>
    </AuthCard>
  );
}
