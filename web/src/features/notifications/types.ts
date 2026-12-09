export interface Notification {
  id: string;
  type: string;
  message: string;
  payload: { reservationId?: string } | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationSummary {
  unread: number;
  teamChange: { id: string; message: string } | null;
}
