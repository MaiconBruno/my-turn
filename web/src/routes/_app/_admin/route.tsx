import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { loadSession } from '@/features/auth/queries';

/** Painel administrativo: quem não é admin volta ao início. A API recusa de qualquer forma. */
export const Route = createFileRoute('/_app/_admin')({
  beforeLoad: async ({ context }) => {
    const { user } = await loadSession(context.queryClient);
    if (user?.role !== 'admin') redirect({ to: '/', throw: true });
  },
  component: Outlet,
});
