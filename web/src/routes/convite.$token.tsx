import { createFileRoute } from '@tanstack/react-router';
import { AcceptInvitationForm } from '@/features/auth/components/AcceptInvitationForm';

export const Route = createFileRoute('/convite/$token')({ component: InvitationRoute });

function InvitationRoute() {
  const { token } = Route.useParams();
  return <AcceptInvitationForm token={token} />;
}
