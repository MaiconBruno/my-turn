import { canSeeDetails, type Viewer } from './visibility';

const reservation = { ownerId: 'dono', teamId: 'ti', participantIds: ['convidado'] };
const viewer = (id: string, role: Viewer['role'], managedTeamIds: string[] = []): Viewer => ({
  id,
  role,
  managedTeamIds,
});

describe('visibilidade da reserva', () => {
  it('RF39: admin, dono, participante e gerente da equipe veem os detalhes', () => {
    expect(canSeeDetails(viewer('a', 'admin'), reservation)).toBe(true);
    expect(canSeeDetails(viewer('dono', 'collaborator'), reservation)).toBe(true);
    expect(canSeeDetails(viewer('convidado', 'collaborator'), reservation)).toBe(true);
    expect(canSeeDetails(viewer('g', 'manager', ['ti']), reservation)).toBe(true);
  });

  it('RF40: para os demais o horário é só "ocupado"', () => {
    expect(canSeeDetails(viewer('x', 'collaborator'), reservation)).toBe(false);
    expect(canSeeDetails(viewer('g', 'manager', ['rh']), reservation)).toBe(false);
    expect(canSeeDetails(viewer('g', 'manager', ['ti']), { ...reservation, teamId: null })).toBe(
      false,
    );
  });
});
