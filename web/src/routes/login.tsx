import { createFileRoute, redirect } from '@tanstack/react-router';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { loadSession } from '@/features/auth/queries';

export const Route = createFileRoute('/login')({
  beforeLoad: async ({ context }) => {
    const { user, rateLimited } = await loadSession(context.queryClient);
    // Quem já tem sessão não precisa ver o login.
    if (user) redirect({ to: '/', throw: true });
    return { rateLimited };
  },
  component: LoginPage,
});

function LoginPage() {
  const { rateLimited } = Route.useRouteContext();
  return <LoginForm rateLimited={rateLimited} />;
}
