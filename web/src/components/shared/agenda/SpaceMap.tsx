import { CircleDashed, CircleSlash, User, UserCheck } from 'lucide-react';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from 'cn';

export type SeatState = 'free' | 'occupied' | 'mine' | 'closed';

/** Tipo de espaço (ADR 0016): define o desenho. */
export type SpaceLayout = 'single' | 'shared_table' | 'meeting';

export interface Seat {
  id: string;
  /** Nome do lugar para o leitor de tela e a linha abaixo do desenho ("Lugar A1"). */
  name: string;
  /** Rótulo curto no desenho ("A1"), quando o lugar tem nome. */
  label?: string;
  state: SeatState;
  /** Horários ocupados e por quem, quando a pessoa pode ver. */
  details: string[];
  /** Quem ocupa; `null` quando o nome não pode ser visto (RF40). O primeiro aparece no desenho. */
  people?: (string | null)[];
  /** Inicia a reserva; só em lugar com horário livre. Vale para clique, Enter e espaço. */
  onOpen?: () => void;
}

// RNF14 e RNF32: o estado tem ícone e texto (legenda e nome acessível), nunca só a cor.
const STATE_TEXT: Record<SeatState, string> = {
  free: 'Livre',
  occupied: 'Ocupado',
  mine: 'Sua reserva',
  closed: 'Encerrado',
};

const LEGEND: { state: SeatState; icon: typeof User; color: string }[] = [
  { state: 'free', icon: CircleDashed, color: 'text-primary' },
  { state: 'occupied', icon: User, color: 'text-zinc-500' },
  { state: 'mine', icon: UserCheck, color: 'text-primary' },
  { state: 'closed', icon: CircleSlash, color: 'text-zinc-400' },
];

// Cores fixas da planta (piso, madeira, parede, plantas). Os estados usam os tokens da paleta.
const FLOOR = '#fbf8f3';
const PLANK = '#f1ebe1';
const WALL = '#3f3f46';
const WOOD = { fill: '#e6cca4', stroke: '#c9a677', grain: '#dabb8e' };
const GLASS = '#d6e8f5';
const DARK = '#27272a';
const WALL_INSET = 10;

const CHAIR: Record<SeatState, { seat: string; back: string }> = {
  free: { seat: 'fill-card stroke-primary', back: 'fill-primary/20' },
  occupied: { seat: 'fill-zinc-200 stroke-zinc-400', back: 'fill-zinc-400' },
  mine: { seat: 'fill-primary/15 stroke-primary', back: 'fill-primary' },
  closed: { seat: 'fill-zinc-100 stroke-zinc-300', back: 'fill-zinc-300' },
};

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : '']
    .map((word) => word?.charAt(0).toUpperCase())
    .join('');
};

const describe = (seat: Seat) => [seat.name, STATE_TEXT[seat.state], ...seat.details].join('. ');

interface Place {
  x: number;
  y: number;
  /** Rotação da cadeira: 0 olha para cima, 180 para baixo. */
  rotate: number;
  labelY: number;
}

interface Plan {
  width: number;
  height: number;
  places: Place[];
  /** Onde começa o vão da porta, na parede de baixo. */
  doorX: number;
}

/** Largura entre lugares vizinhos na mesa e na sala de reunião. */
const STEP = 84;
/** Margem lateral entre a parede e a mesa (cabe a tela da sala de reunião). */
const SIDE = 85;

/**
 * A planta de cada tipo de espaço, vista de cima. A cabine tem uma cadeira virada para a mesa
 * encostada na parede; a mesa compartilhada e a sala de reunião dividem as cadeiras em duas
 * fileiras, uma de cada lado da mesa, e a sala cresce com o número de lugares.
 */
function planOf(layout: SpaceLayout, count: number): Plan {
  if (layout === 'single') {
    return {
      width: 280,
      height: 200,
      doorX: 200,
      places: [{ x: 140, y: 98, rotate: 0, labelY: 0 }],
    };
  }
  const cols = Math.max(2, Math.ceil(count / 2));
  const width = cols * STEP + SIDE * 2;
  return {
    width,
    height: 290,
    doorX: width - 70,
    places: Array.from({ length: count }, (_, index) => {
      const top = index < cols;
      const x = SIDE + STEP * ((top ? index : index - cols) + 0.5);
      return top ? { x, y: 92, rotate: 180, labelY: 50 } : { x, y: 198, rotate: 0, labelY: 252 };
    }),
  };
}

/** Cadeira vista de cima, desenhada olhando para cima: o encosto fica embaixo. */
function Chair({ state, rotate }: { state: SeatState; rotate: number }) {
  const style = CHAIR[state];
  return (
    <g transform={`rotate(${String(rotate)})`}>
      <rect x={-20} y={14} width={40} height={10} rx={5} className={style.back} />
      <rect
        x={-18}
        y={-17}
        width={36}
        height={32}
        rx={11}
        strokeWidth={2}
        strokeDasharray={state === 'free' ? '4 3' : undefined}
        className={style.seat}
      />
    </g>
  );
}

/** O que vai no assento: "+" no livre que abre a reserva, as iniciais ou um ícone genérico (RF40). */
function Glyph({ seat }: { seat: Seat }) {
  const person = seat.people?.[0];
  if (person === undefined) {
    const free = seat.state === 'free';
    // O "+" convida a clicar: só aparece onde o clique abre a reserva.
    if (free && !seat.onOpen) return null;
    return (
      <text
        textAnchor="middle"
        dominantBaseline="central"
        className={cn('text-lg font-semibold', free ? 'fill-primary' : 'fill-zinc-400')}
      >
        {free ? '+' : '–'}
      </text>
    );
  }
  return (
    <>
      <circle r={12.5} className={seat.state === 'mine' ? 'fill-primary' : 'fill-zinc-600'} />
      {person ? (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          data-slot="seat-person"
          className="fill-white text-[10px] font-semibold"
        >
          {initials(person)}
        </text>
      ) : (
        <User data-slot="seat-person" x={-8} y={-8} width={16} height={16} className="text-white" />
      )}
    </>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${String(x)} ${String(y)})`}>
      <circle r={12} fill="#c98b5e" />
      <circle r={9.5} fill="#7c5135" />
      {[0, 72, 144, 216, 288].map((angle, index) => (
        <ellipse
          key={angle}
          cy={-9}
          rx={5.5}
          ry={11}
          transform={`rotate(${String(angle + 18)})`}
          fill={index % 2 ? '#5d9e63' : '#3f7f48'}
        />
      ))}
      <circle r={4} fill="#79b980" />
    </g>
  );
}

/** Porta na parede de baixo: vão na parede, folha aberta e o arco de abertura. */
function Door({ x, height }: { x: number; height: number }) {
  const wallY = height - WALL_INSET;
  const top = wallY - 40;
  return (
    <g>
      <rect x={x} y={wallY - 4} width={40} height={8} className="fill-card" />
      <line x1={x} y1={wallY} x2={x} y2={top} stroke={WALL} strokeWidth={2.5} />
      <path
        d={`M ${String(x)} ${String(top)} A 40 40 0 0 1 ${String(x + 40)} ${String(wallY)}`}
        fill="none"
        stroke={WALL}
        strokeWidth={1}
        strokeDasharray="3 3"
      />
    </g>
  );
}

/** Janela na parede de cima, centralizada. */
function Window({ width }: { width: number }) {
  return (
    <rect
      x={width / 2 - 70}
      y={WALL_INSET - 3}
      width={140}
      height={6}
      fill={GLASS}
      stroke={WALL}
      strokeWidth={1}
    />
  );
}

/** Cabine: mesa na parede com monitor, teclado e luminária, e painéis acústicos nas laterais. */
function Cabin({ shadow }: { shadow: string }) {
  return (
    <g>
      <rect
        x={70}
        y={16}
        width={140}
        height={46}
        rx={4}
        fill={WOOD.fill}
        stroke={WOOD.stroke}
        filter={shadow}
      />
      <rect x={112} y={21} width={56} height={7} rx={2} fill={DARK} />
      <rect x={136} y={28} width={8} height={5} fill="#52525b" />
      <rect x={120} y={39} width={40} height={11} rx={2} className="fill-white stroke-zinc-300" />
      <ellipse cx={172} cy={45} rx={4} ry={5.5} className="fill-white stroke-zinc-300" />
      <circle cx={88} cy={34} r={8} fill="#fde68a" stroke="#eab308" />
      <circle cx={88} cy={34} r={3} fill="#facc15" />
      {[0, 1, 2].map((row) => (
        <g key={row} className="fill-zinc-300">
          <rect x={15} y={68 + row * 32} width={7} height={26} rx={2} />
          <rect x={258} y={68 + row * 32} width={7} height={26} rx={2} />
        </g>
      ))}
      <Plant x={46} y={162} />
    </g>
  );
}

/** Mesa compartilhada: tampo de madeira, notebook em cada lugar tomado e plantas nos cantos. */
function SharedTable({ plan, seats, shadow }: { plan: Plan; seats: Seat[]; shadow: string }) {
  const tableWidth = plan.width - SIDE * 2;
  return (
    <g>
      <Window width={plan.width} />
      <rect
        x={SIDE}
        y={120}
        width={tableWidth}
        height={50}
        rx={6}
        fill={WOOD.fill}
        stroke={WOOD.stroke}
        strokeWidth={1.5}
        filter={shadow}
      />
      <line x1={SIDE + 10} y1={145} x2={SIDE + tableWidth - 10} y2={145} stroke={WOOD.grain} />
      {plan.places.map((place, index) => {
        const seat = seats[index];
        if (seat?.state !== 'occupied' && seat?.state !== 'mine') return null;
        const top = place.rotate === 180;
        return (
          <g key={seat.id} transform={`translate(${String(place.x)} ${String(top ? 125 : 152)})`}>
            <rect x={-13} width={26} height={13} rx={2} className="fill-zinc-300 stroke-zinc-400" />
            <rect x={-11} y={top ? 1.5 : 10} width={22} height={1.5} className="fill-zinc-500" />
          </g>
        );
      })}
      <Plant x={40} y={40} />
      <Plant x={plan.width - 40} y={40} />
    </g>
  );
}

/** Sala de reunião: mesa oval com viva-voz no centro e tela na parede da esquerda. */
function MeetingRoom({ plan, shadow }: { plan: Plan; shadow: string }) {
  const tableWidth = plan.width - SIDE * 2;
  const center = SIDE + tableWidth / 2;
  return (
    <g>
      <Window width={plan.width} />
      <rect
        x={SIDE}
        y={118}
        width={tableWidth}
        height={56}
        rx={28}
        fill={WOOD.fill}
        stroke={WOOD.stroke}
        strokeWidth={1.5}
        filter={shadow}
      />
      <ellipse
        cx={center}
        cy={146}
        rx={tableWidth / 2 - 26}
        ry={13}
        fill="none"
        stroke={WOOD.grain}
      />
      <circle cx={center} cy={146} r={9} fill={DARK} />
      <circle cx={center} cy={146} r={3} fill="#71717a" />
      <rect x={16} y={106} width={8} height={80} rx={2} fill={DARK} />
      <Plant x={plan.width - 40} y={40} />
    </g>
  );
}

function Drawing({
  label,
  layout,
  seats,
  active,
  onActive,
}: {
  label: string;
  layout: SpaceLayout;
  seats: Seat[];
  active: number | null;
  onActive: (index: number | null) => void;
}) {
  const id = useId();
  const floor = `${id}-floor`;
  const shadow = `url(#${id}-shadow)`;
  const plan = planOf(layout, seats.length);
  const { width, height, places, doorX } = plan;
  const press = (open: () => void) => (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    open();
  };

  return (
    <svg
      role="group"
      aria-label={label}
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      style={{ maxWidth: width * 1.5 }}
      className="mx-auto w-full select-none"
    >
      <defs>
        <pattern id={floor} width={180} height={36} patternUnits="userSpaceOnUse">
          <rect width={180} height={36} fill={FLOOR} />
          <path d="M0 12H180M0 24H180M0 36H180" stroke={PLANK} strokeWidth={0.8} />
          <path d="M60 0V12M150 12V24M20 24V36M110 24V36" stroke={PLANK} strokeWidth={0.8} />
        </pattern>
        <filter id={`${id}-shadow`} x="-10%" y="-20%" width="120%" height="150%">
          <feDropShadow dy={2} stdDeviation={2} floodColor="#000" floodOpacity={0.14} />
        </filter>
      </defs>
      <g aria-hidden>
        <rect
          x={WALL_INSET}
          y={WALL_INSET}
          width={width - WALL_INSET * 2}
          height={height - WALL_INSET * 2}
          rx={4}
          fill={`url(#${floor})`}
          stroke={WALL}
          strokeWidth={5}
        />
        {layout === 'single' && <Cabin shadow={shadow} />}
        {layout === 'shared_table' && <SharedTable plan={plan} seats={seats} shadow={shadow} />}
        {layout === 'meeting' && <MeetingRoom plan={plan} shadow={shadow} />}
        <Door x={doorX} height={height} />
      </g>

      {seats.map((seat, index) => {
        const place = places[index];
        if (!place) return null;
        const { onOpen } = seat;
        return (
          <g key={seat.id}>
            <g
              role={onOpen ? 'button' : 'img'}
              tabIndex={onOpen ? 0 : undefined}
              aria-label={describe(seat)}
              data-seat={seat.label ?? seat.id}
              data-state={seat.state}
              transform={`translate(${String(place.x)} ${String(place.y)})`}
              onClick={onOpen}
              onKeyDown={onOpen ? press(onOpen) : undefined}
              onMouseEnter={() => {
                onActive(index);
              }}
              onMouseLeave={() => {
                onActive(null);
              }}
              onFocus={() => {
                onActive(index);
              }}
              onBlur={() => {
                onActive(null);
              }}
              className={cn('outline-none', onOpen && 'cursor-pointer')}
            >
              <title>{describe(seat)}</title>
              <circle
                r={32}
                strokeWidth={2}
                className={
                  active === index
                    ? 'fill-primary/10 stroke-primary'
                    : 'fill-transparent stroke-none'
                }
              />
              <Chair state={seat.state} rotate={place.rotate} />
              <Glyph seat={seat} />
            </g>
            {seat.label && (
              <text
                x={place.x}
                y={place.labelY}
                textAnchor="middle"
                aria-hidden
                className="fill-foreground text-xs font-medium"
              >
                {seat.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Linha abaixo do desenho sem lugar em foco: o próprio lugar na cabine, um resumo nos demais. */
function summary(seats: Seat[]) {
  const [only] = seats;
  if (seats.length === 1 && only) return [STATE_TEXT[only.state], ...only.details].join('. ');
  const free = seats.filter((seat) => seat.state === 'free').length;
  return `${String(free)} de ${String(seats.length)} lugares com horário livre`;
}

interface Props {
  label: string;
  layout: SpaceLayout;
  seats: Seat[];
  /** Abaixo do desenho, por exemplo a ação que vale para o espaço todo. */
  footer?: ReactNode;
}

/**
 * Mapa do espaço (ADR 0016, RF86): a planta vista de cima, com uma cadeira por lugar. Não escolhe o
 * lugar nem decide regra. Cada cadeira tem nome acessível com estado e horários, e a linha abaixo do
 * desenho descreve o lugar sob o mouse ou o foco do teclado.
 */
export function SpaceMap({ label, layout, seats, footer }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const focused = active === null ? undefined : seats[active];
  const closed = seats.some((seat) => seat.state === 'closed');

  return (
    <div className="flex flex-col gap-3">
      <Drawing label={label} layout={layout} seats={seats} active={active} onActive={setActive} />
      <p aria-live="polite" className="min-h-5 text-center text-sm">
        {focused ? describe(focused) : summary(seats)}
      </p>
      <ul
        aria-label="Legenda"
        className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground"
      >
        {LEGEND.filter((item) => item.state !== 'closed' || closed).map(
          ({ state, icon: Icon, color }) => (
            <li key={state} className="flex items-center gap-1.5">
              <Icon aria-hidden className={cn('size-4', color)} />
              {STATE_TEXT[state]}
            </li>
          ),
        )}
      </ul>
      {footer}
    </div>
  );
}
