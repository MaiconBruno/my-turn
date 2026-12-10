import { CircleDashed, CircleSlash, User, UserCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from 'cn';

export type SeatState = 'free' | 'occupied' | 'mine' | 'closed';

/** Tipo de espaço (ADR 0016): define o desenho. */
export type SpaceLayout = 'single' | 'shared_table' | 'meeting';

export interface Seat {
  id: string;
  /** Nome na lista, para o leitor de tela ("Lugar A1"). */
  name: string;
  /** Rótulo curto no desenho ("A1"), quando o lugar tem nome. */
  label?: string;
  state: SeatState;
  /** Horários ocupados e por quem, quando a pessoa pode ver. */
  details: string[];
  /** Quem ocupa; `null` quando o nome não pode ser visto (RF40). O primeiro aparece no desenho. */
  people?: (string | null)[];
  /** Link que inicia a reserva; só em lugar com horário livre. */
  action?: ReactNode;
  /** Clique no lugar do desenho: atalho do mouse, o teclado usa o `action` da lista. */
  onOpen?: () => void;
}

// RNF14 e RNF32: o estado tem ícone e texto, nunca só a cor.
const STATES = {
  free: { text: 'Livre', icon: CircleDashed, style: 'border-2 border-dashed border-primary' },
  occupied: { text: 'Ocupado', icon: User, style: 'bg-muted' },
  closed: { text: 'Encerrado', icon: CircleSlash, style: 'bg-muted' },
  mine: { text: 'Sua reserva', icon: UserCheck, style: 'border-2 border-primary bg-primary/10' },
};

const SEAT_STYLE: Record<SeatState, string> = {
  free: 'fill-card stroke-primary',
  occupied: 'fill-muted stroke-muted-foreground',
  closed: 'fill-muted stroke-border',
  mine: 'fill-primary/15 stroke-primary',
};

const RADIUS = 20;

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : '']
    .map((word) => word?.charAt(0).toUpperCase())
    .join('');
};

/**
 * Onde fica cada lugar. A cabine tem um; a mesa e a sala de reunião dividem os lugares em duas
 * fileiras, uma de cada lado da mesa, e o desenho cresce com o número de lugares.
 */
function geometry(layout: SpaceLayout, count: number) {
  if (layout === 'single') {
    return { width: 260, height: 180, at: () => ({ x: 130, y: 126, labelY: 0 }) };
  }
  const cols = Math.max(1, Math.ceil(count / 2));
  const width = Math.max(260, cols * 64 + 80);
  const step = (width - 80) / cols;
  return {
    width,
    height: 220,
    at: (index: number) => {
      const top = index < cols;
      const col = top ? index : index - cols;
      return { x: 40 + step * (col + 0.5), y: top ? 56 : 164, labelY: top ? 24 : 204 };
    },
  };
}

function Glyph({ seat, x, y }: { seat: Seat; x: number; y: number }) {
  const text = (content: string) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      data-slot={content === '+' || content === '–' ? undefined : 'seat-person'}
      className="fill-foreground text-sm font-semibold"
    >
      {content}
    </text>
  );
  const person = seat.people?.[0];
  if (person === undefined && seat.state === 'free') return text('+');
  if (person) return text(initials(person));
  if (person === null) {
    return (
      <User
        data-slot="seat-person"
        x={x - 10}
        y={y - 10}
        width={20}
        height={20}
        className="text-foreground"
      />
    );
  }
  return text('–');
}

/** O desenho: paredes, móvel e os lugares. É só visual; a lista abaixo diz o mesmo em texto. */
function Drawing({ label, layout, seats }: { label: string; layout: SpaceLayout; seats: Seat[] }) {
  const { width, height, at } = geometry(layout, seats.length);
  return (
    <svg
      role="img"
      aria-label={`Desenho: ${label}`}
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      className="mx-auto w-full max-w-xl"
    >
      <rect
        x={4}
        y={4}
        width={width - 8}
        height={height - 8}
        rx={12}
        strokeWidth={2}
        className="fill-card stroke-border"
      />
      {layout === 'single' ? (
        <>
          <rect x={70} y={36} width={120} height={50} rx={6} className="fill-muted stroke-border" />
          <rect x={105} y={44} width={50} height={10} rx={2} className="fill-muted-foreground/50" />
        </>
      ) : (
        <rect
          x={40}
          y={90}
          width={width - 80}
          height={40}
          rx={layout === 'meeting' ? 20 : 4}
          className="fill-muted stroke-border"
        />
      )}
      {seats.map((seat, index) => {
        const { x, y, labelY } = at(index);
        return (
          <g
            key={seat.id}
            data-seat={seat.label ?? seat.id}
            data-state={seat.state}
            onClick={seat.onOpen}
            className={seat.onOpen ? 'cursor-pointer' : undefined}
          >
            <circle
              cx={x}
              cy={y}
              r={RADIUS}
              strokeWidth={2}
              strokeDasharray={seat.state === 'free' ? '5 4' : undefined}
              className={SEAT_STYLE[seat.state]}
            />
            <Glyph seat={seat} x={x} y={y} />
            {seat.label && (
              <text x={x} y={labelY} textAnchor="middle" className="fill-foreground text-xs">
                {seat.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

interface Props {
  label: string;
  layout: SpaceLayout;
  seats: Seat[];
  /** Abaixo da lista, por exemplo a ação que vale para o espaço todo. */
  footer?: ReactNode;
}

/** Mapa do espaço (ADR 0016, RF86): desenho e lista de lugares. Não escolhe o lugar nem decide regra. */
export function SpaceMap({ label, layout, seats, footer }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Drawing label={label} layout={layout} seats={seats} />
      <ul
        aria-label={label}
        className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]"
      >
        {seats.map((seat) => {
          const { text, icon: Icon, style } = STATES[seat.state];
          return (
            <li
              key={seat.id}
              data-state={seat.state}
              className={cn('flex flex-col items-center gap-1 rounded-lg p-4 text-center', style)}
            >
              <Icon aria-hidden className="size-6" />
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
      {footer}
    </div>
  );
}
