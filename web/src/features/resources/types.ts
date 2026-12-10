export type Category = 'room' | 'workstation' | 'vehicle' | 'equipment';

export interface Resource {
  id: string;
  name: string;
  description: string | null;
  category: Category;
  /** ADR 0016: `shared_seats` é a mesa compartilhada, que tem total de lugares. */
  occupancyMode?: 'exclusive' | 'shared_seats';
  /** ADR 0016: define o mapa mostrado. */
  layout?: 'single' | 'shared_table' | 'meeting';
  isActive: boolean;
  location: string | null;
  capacity: number | null;
  plate: string | null;
  model: string | null;
  quantity: number | null;
  bookingMode: 'hourly' | 'daily' | null;
}
