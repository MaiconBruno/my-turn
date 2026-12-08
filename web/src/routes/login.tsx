import { createFileRoute, redirect } from '@tanstack/react-router';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { sessionQuery } from '@/features/auth/queries';

export const Route = createFileRoute('/login')({
  beforeLoad: async ({ context }) => {
    // Quem já tem sessão não precisa ver o login.
    if (await context.queryClient.query(sessionQuery)) redirect({ to: '/', throw: true });
  },
  component: LoginForm,
});
