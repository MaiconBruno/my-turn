import type { TeamSummary } from './types';

export const teamCounts = (team: TeamSummary) =>
  `${String(team.managerIds.length)} gerente(s) · ${String(team.memberCount)} colaborador(es)`;
