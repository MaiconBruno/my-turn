import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Button } from '@/components/ui/button';
import { forgotPassword } from '../api';
import { forgotSchema, type ForgotValues } from '../schemas';
import { AuthCard } from './AuthCard';
import { SecurityShowcase } from './SecurityShowcase';

/** UC24, RF48: a resposta é a mesma exista ou não a conta. */
export function ForgotPasswordForm() {
  const request = useMutation({ mutationFn: forgotPassword });
  const { register, handleSubmit, formState } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  return (
    <AuthCard title="Receba um link para criar uma senha nova." aside={<SecurityShowcase />}>
      {request.isSuccess ? (
        <p role="status">
          Se o e-mail estiver cadastrado, você receberá um link em instantes. Ele vale 1 hora.
        </p>
      ) : (
        <form
          noValidate
          className="flex flex-col gap-7.5"
          onSubmit={(event) =>
            void handleSubmit(({ email }) => {
              request.mutate(email);
            })(event)
          }
        >
          <ErrorAlert errors={[request.error]} />
          <Field
            id="email"
            label="E-mail"
            type="email"
            autoComplete="username"
            error={formState.errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" disabled={request.isPending}>
            Enviar link
          </Button>
        </form>
      )}
      <Link to="/login" className="text-sm underline">
        Voltar para o login
      </Link>
    </AuthCard>
  );
}
