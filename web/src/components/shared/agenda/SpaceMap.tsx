import { CircleDashed, CircleSlash, User, UserCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from 'cn';

export type SeatState = 'free' | 'occupied' | 'mine' | 'closed';

export interface Seat {
  id: string;
  name: string;
  state: SeatState;
  /** Horários ocupados e por quem, quando a pessoa pode ver. */
  details: string[];
  /** Quem reservou o lugar; `null` quando o nome não pode ser visto (RF40). */
  people?: (string | null)[];
  /** Link que inicia a reserva; só em lugar com horário livre. */
  action?: ReactNode;
}

// RNF14 e RNF32: o estado tem ícone e texto, nunca só a cor.
const STATES = {
  free: { text: 'Livre', icon: CircleDashed, style: 'border-2 border-dashed border-primary' },
  occupied: { text: 'Ocupado', icon: User, style: 'bg-muted' },
  closed: { text: 'Encerrado', icon: CircleSlash, style: 'bg-muted' },
  mine: { text: 'Sua reserva', icon: UserCheck, style: 'border-2 border-primary bg-primary/10' },
};

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : '']
    .map((word) => word?.charAt(0).toUpperCase())
    .join('');
};

/** Círculo com as iniciais; o nome já está escrito no cartão, então é só visual. */
function Person({ name }: { name: string | null }) {
  return (
    <span
      aria-hidden
      data-slot="seat-person"
      className="flex size-12 items-center justify-center rounded-full border-2 border-primary bg-card font-semibold text-card-foreground"
    >
      {name ? initials(name) : <User className="size-6" />}
    </span>
  );
}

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
            {seat.people && seat.people.length > 0 ? (
              <span className="flex -space-x-2">
                {seat.people.map((name) => (
                  <Person key={name ?? ''} name={name} />
                ))}
              </span>
            ) : (
              <Icon aria-hidden className="size-8" />
            )}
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
