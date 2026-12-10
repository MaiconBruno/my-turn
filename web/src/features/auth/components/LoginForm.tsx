import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { errorMessage, messageFor } from '@/lib/errors';
import { useLogin } from '../queries';
import { loginSchema, type LoginValues } from '../schemas';
import { AuthCard } from './AuthCard';
import { LoginShowcase } from './LoginShowcase';
import { AlertText } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';

export function LoginForm({ rateLimited }: { rateLimited: boolean }) {
  const login = useLogin();
  // O aviso da consulta da sessão dá lugar à resposta assim que a pessoa tenta entrar.
  const alert = login.isIdle
    ? rateLimited && messageFor('RATE_LIMITED')
    : login.error && errorMessage(login.error);
  const { register, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <AuthCard
      title="Entre para reservar salas, estações, veículos e equipamentos."
      aside={<LoginShowcase />}
    >
      <form
        noValidate
        className="flex flex-col gap-7.5"
        onSubmit={(event) =>
          void handleSubmit((values) => {
            login.mutate(values);
          })(event)
        }
      >
        {alert && <AlertText>{alert}</AlertText>}
        <Field
          id="email"
          label="E-mail"
          type="email"
          autoComplete="username"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <Field
          id="password"
          label="Senha"
          type="password"
          autoComplete="current-password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </Button>
        <Link to="/esqueci-senha" className="text-sm underline">
          Esqueci minha senha
        </Link>
      </form>
    </AuthCard>
  );
}
