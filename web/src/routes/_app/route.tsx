import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { AppShell } from '@/components/shared/AppShell';
import { loadSession, sessionQuery, useLogout } from '@/features/auth/queries';

/** Área logada: exige sessão e prende na troca de senha quando ela é obrigatória (RF47). */
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    const { user } = await loadSession(context.queryClient);
    const changing = location.pathname === '/trocar-senha';
    // `throw: true` faz o redirect lançar; o encadeamento opcional só atende o TypeScript.
    if (!user) redirect({ to: '/login', throw: true });
    if (user?.mustChangePassword && !changing) redirect({ to: '/trocar-senha', throw: true });
    if (!user?.mustChangePassword && changing) redirect({ to: '/', throw: true });
  },
  component: AppLayout,
});

function AppLayout() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const logout = useLogout();
  // A troca obrigatória não tem menu: nada mais está liberado.
  if (user?.mustChangePassword) return <Outlet />;
  return (
    <AppShell
      isAdmin={user?.role === 'admin'}
      onLogout={() => {
        logout.mutate();
      }}
    >
      <Outlet />
    </AppShell>
  );
}
