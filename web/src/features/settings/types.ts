export interface Opening {
  weekday: number;
  opensAt: string;
  closesAt: string;
}

export interface CategoryRule {
  category: 'room' | 'workstation' | 'vehicle' | 'equipment';
  maxAdvanceDays: number;
  maxActiveReservations: number;
}

export interface Settings {
  businessHours: Opening[];
  categoryRules: CategoryRule[];
}
