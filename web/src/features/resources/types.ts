export type Category = 'room' | 'workstation' | 'vehicle' | 'equipment';

export interface Resource {
  id: string;
  name: string;
  description: string | null;
  category: Category;
  isActive: boolean;
  location: string | null;
  capacity: number | null;
  plate: string | null;
  model: string | null;
  quantity: number | null;
  bookingMode: 'hourly' | 'daily' | null;
}
