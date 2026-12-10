import { Loading } from '@/components/shared/Loading';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Button } from '@/components/ui/button';
import { resetPassword } from '../api';
import { useResetLink } from '../queries';
import { newPasswordSchema, type NewPasswordValues } from '../schemas';
import { AuthCard } from './AuthCard';

/** UC24, RF49: senha nova pelo link; link vencido ou usado mostra o motivo. */
export function ResetPasswordForm({ token }: { token: string }) {
  const link = useResetLink(token);
  const queryClient = useQueryClient();
  const reset = useMutation({
    mutationFn: (newPassword: string) => resetPassword(token, newPassword),
    // A troca encerra as sessões: nada do que estava em cache vale mais.
    onSuccess: () => {
      queryClient.clear();
    },
  });
  const { register, handleSubmit, formState } = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { newPassword: '', confirmation: '' },
  });

  return (
    <AuthCard title="Redefinir senha">
      {reset.isSuccess && <p role="status">Senha alterada. Entre com a senha nova.</p>}
      {!reset.isSuccess && !link.data && !link.error && <Loading />}
      {!reset.isSuccess && <ErrorAlert errors={[link.error, reset.error]} />}
      {!reset.isSuccess && link.data && (
        <form
          noValidate
          className="flex flex-col gap-7.5"
          onSubmit={(event) =>
            void handleSubmit(({ newPassword }) => {
              reset.mutate(newPassword);
            })(event)
          }
        >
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
          <Button type="submit" disabled={reset.isPending}>
            Salvar senha
          </Button>
        </form>
      )}
      <Link to="/login" className="text-sm underline">
        Ir para o login
      </Link>
    </AuthCard>
  );
}
