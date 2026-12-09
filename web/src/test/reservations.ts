// Dados de exemplo das telas de reserva.
import { admin } from './admin';

export const me = { ...admin, id: 'me', name: 'Caio', role: 'collaborator' };

export const resource = (id: string, name: string, extra: object = {}) => ({
  id,
  name,
  description: null,
  category: 'room',
  isActive: true,
  location: '2º andar',
  capacity: 3,
  plate: null,
  model: null,
  quantity: null,
  bookingMode: 'hourly',
  ...extra,
});

export const room = resource('s1', 'Sala Aurora');
export const desk = resource('e1', 'Estação 1', { category: 'workstation', capacity: null });
export const camera = resource('q1', 'Câmera', {
  category: 'equipment',
  capacity: null,
  quantity: 4,
});
export const car = resource('v1', 'Gol', { category: 'vehicle', bookingMode: 'daily' });

export const booking = (extra: object = {}) => ({
  id: 'r1',
  resource: { id: 'e1', name: 'Estação 1', category: 'workstation', bookingMode: 'hourly' },
  startAt: '2030-01-07T12:00:00Z',
  endAt: '2030-01-07T13:00:00Z',
  quantity: null,
  status: 'confirmed',
  statusReason: null,
  version: 1,
  requiresApproval: false,
  owner: { id: 'me', name: 'Caio' },
  participants: [] as { id: string; name: string }[],
  participating: false,
  canManage: true,
  ...extra,
});

export const meeting = (extra: object = {}) =>
  booking({
    resource: { id: 's1', name: 'Sala Aurora', category: 'room', bookingMode: 'hourly' },
    requiresApproval: true,
    status: 'pending',
    ...extra,
  });

export const people = [
  { id: 'p1', name: 'Lia', teamName: 'Dados' },
  { id: 'p2', name: 'Bia', teamName: null },
];
