import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { loadSession } from '@/features/auth/queries';

/** Telas de gestão, do administrador e do gerente; o que cada um vê quem decide é a API. */
export const Route = createFileRoute('/_app/_staff')({
  beforeLoad: async ({ context }) => {
    const { user } = await loadSession(context.queryClient);
    if (user?.role !== 'admin' && user?.role !== 'manager') redirect({ to: '/', throw: true });
  },
  component: Outlet,
});
