import { CircleDashed, User, UserCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from 'cn';

export type SeatState = 'free' | 'occupied' | 'mine';

export interface Seat {
  id: string;
  name: string;
  state: SeatState;
  /** Horários ocupados e por quem, quando a pessoa pode ver. */
  details: string[];
  /** Link que inicia a reserva; só em lugar com horário livre. */
  action?: ReactNode;
}

// RNF14 e RNF32: o estado tem ícone e texto, nunca só a cor.
const STATES = {
  free: { text: 'Livre', icon: CircleDashed, style: 'border-2 border-dashed border-primary' },
  occupied: { text: 'Ocupado', icon: User, style: 'bg-muted' },
  mine: { text: 'Sua reserva', icon: UserCheck, style: 'border-2 border-primary bg-primary/10' },
};

/** Mapa do espaço (ADR 0016, RF86): um cartão por lugar. Não escolhe o lugar nem decide regra. */
export function SpaceMap({ label, seats }: { label: string; seats: Seat[] }) {
  return (
    <ul
      aria-label={label}
      className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]"
    >
      {seats.map((seat) => {
        const { text, icon: Icon, style } = STATES[seat.state];
        return (
          <li
            key={seat.id}
            data-state={seat.state}
            className={cn('flex flex-col items-center gap-2 rounded-lg p-5 text-center', style)}
          >
            <Icon aria-hidden className="size-8" />
            <span className="font-medium">{seat.name}</span>
            <span>{text}</span>
            {seat.details.map((detail) => (
              <span key={detail} className="text-sm">
                {detail}
              </span>
            ))}
            {seat.action}
          </li>
        );
      })}
    </ul>
  );
}
