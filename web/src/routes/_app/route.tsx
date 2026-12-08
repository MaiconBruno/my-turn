import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { sessionQuery } from '@/features/auth/queries';

/** Área logada: exige sessão e prende na troca de senha quando ela é obrigatória (RF47). */
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    const user = await context.queryClient.query(sessionQuery);
    const changing = location.pathname === '/trocar-senha';
    // `throw: true` faz o redirect lançar; o encadeamento opcional só atende o TypeScript.
    if (!user) redirect({ to: '/login', throw: true });
    if (user?.mustChangePassword && !changing) redirect({ to: '/trocar-senha', throw: true });
    if (!user?.mustChangePassword && changing) redirect({ to: '/', throw: true });
  },
  component: Outlet,
});
