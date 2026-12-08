import { createFileRoute } from '@tanstack/react-router';
import { TeamsPage } from '@/features/teams/components/TeamsPage';

export const Route = createFileRoute('/_app/_admin/equipes')({ component: TeamsPage });
