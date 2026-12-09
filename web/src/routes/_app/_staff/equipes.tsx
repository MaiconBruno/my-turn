import { createFileRoute } from '@tanstack/react-router';
import { useIsManager } from '@/features/auth/queries';
import { ManagerTeamsPage } from '@/features/teams/components/ManagerTeamsPage';
import { TeamsPage } from '@/features/teams/components/TeamsPage';

export const Route = createFileRoute('/_app/_staff/equipes')({ component: TeamsRoute });

function TeamsRoute() {
  return useIsManager() ? <ManagerTeamsPage /> : <TeamsPage />;
}
