import { Loading } from '@/components/shared/Loading';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Button } from '@/components/ui/button';
import { fetchInvitation } from '../api';
import { useAcceptInvitation } from '../queries';
import { acceptSchema, type AcceptValues } from '../schemas';
import { AuthCard } from './AuthCard';

/** UC03, RF06, RF63: cria a conta pelo link; link vencido ou usado mostra o motivo. */
export function AcceptInvitationForm({ token }: { token: string }) {
  const invitation = useQuery({
    queryKey: ['invitation-link', token],
    queryFn: () => fetchInvitation(token),
    retry: false,
    // Cada consulta conta no limite por IP, que a empresa inteira divide.
    staleTime: Infinity,
  });
  const accept = useAcceptInvitation(token);
  const { register, handleSubmit, formState } = useForm<AcceptValues>({
    resolver: zodResolver(acceptSchema),
    defaultValues: { name: '', password: '', confirmation: '' },
  });

  if (!invitation.data) {
    return (
      <AuthCard title="Convite">
        {invitation.error ? <ErrorAlert errors={[invitation.error]} /> : <Loading />}
        <Link to="/login" className="text-sm underline">
          Ir para o login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={`Crie sua conta (${invitation.data.email})`}>
      <form
        noValidate
        className="flex flex-col gap-7.5"
        onSubmit={(event) =>
          void handleSubmit(({ name, password }) => {
            accept.mutate({ name, password });
          })(event)
        }
      >
        <ErrorAlert errors={[accept.error]} />
        <Field
          id="name"
          label="Seu nome"
          autoComplete="name"
          error={formState.errors.name?.message}
          {...register('name')}
        />
        <Field
          id="password"
          label="Senha"
          type="password"
          autoComplete="new-password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Field
          id="confirmation"
          label="Repita a senha"
          type="password"
          autoComplete="new-password"
          error={formState.errors.confirmation?.message}
          {...register('confirmation')}
        />
        <Button type="submit" disabled={accept.isPending}>
          Criar conta
        </Button>
      </form>
    </AuthCard>
  );
}
