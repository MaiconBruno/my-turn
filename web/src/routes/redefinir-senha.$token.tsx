import { createFileRoute } from '@tanstack/react-router';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';

export const Route = createFileRoute('/redefinir-senha/$token')({ component: ResetRoute });

function ResetRoute() {
  const { token } = Route.useParams();
  return <ResetPasswordForm token={token} />;
}
