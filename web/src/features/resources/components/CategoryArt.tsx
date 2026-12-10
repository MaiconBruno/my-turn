import type { Category } from '../types';

/** Cores de um sólido: topo (mais claro), face da esquerda e face da direita (mais escura). */
type Shades = [top: string, left: string, right: string];

const CORAL: Shades = ['#ffa98c', '#fb7b52', '#d95f39'];
const WOOD: Shades = ['#f2d8ae', '#d9b57f', '#bd965f'];
const WALL: Shades = ['#ffffff', '#f1f1f3', '#e2e2e7'];
const FLOOR: Shades = ['#f7ead4', '#dcc39c', '#c4a97f'];
const DARK: Shades = ['#6b6b76', '#4a4a55', '#34343d'];
const GLASS: Shades = ['#d6efff', '#9fd3f5', '#7cbde6'];
const YELLOW: Shades = ['#ffe08a', '#fbbf24', '#d99a0b'];
const PURPLE: Shades = ['#c9b8ff', '#a78bfa', '#8465e0'];
const GREEN: Shades = ['#8fd6a0', '#4cb368', '#378c4f'];

const COS = 0.866;
const SIN = 0.5;

/** Projeção isométrica: `x` desce para a direita, `y` para a esquerda e `z` sobe. */
const point = (x: number, y: number, z: number) =>
  `${((x - y) * COS).toFixed(1)},${((x + y) * SIN - z).toFixed(1)}`;

const face = (...corners: [number, number, number][]) =>
  corners.map((corner) => point(...corner)).join(' ');

interface BoxProps {
  /** Canto de trás, no chão do sólido. */
  at: [x: number, y: number, z: number];
  /** Largura (x), fundo (y) e altura (z). */
  size: [w: number, d: number, h: number];
  color: Shades;
}

/** Um paralelepípedo com as três faces visíveis: é a peça de que os desenhos são feitos. */
function Box({ at: [x, y, z], size: [w, d, h], color: [top, left, right] }: BoxProps) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <g strokeLinejoin="round" strokeWidth={0.8}>
      <polygon
        points={face([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])}
        fill={left}
        stroke={left}
      />
      <polygon
        points={face([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])}
        fill={right}
        stroke={right}
      />
      <polygon points={face([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={top} stroke={top} />
    </g>
  );
}

/** Roda na lateral do veículo: um círculo deitado no plano `x`–`z`. */
function Wheel({ x, y, z }: { x: number; y: number; z: number }) {
  const [sx, sy] = point(x, y, z).split(',');
  return (
    <g transform={`matrix(${String(COS)} ${String(SIN)} 0 -1 ${String(sx)} ${String(sy)})`}>
      <circle r={14} fill="#26262d" />
      <circle r={6.5} fill="#d4d4d8" />
      <circle r={2} fill="#71717a" />
    </g>
  );
}

function Room() {
  return (
    <>
      <Box at={[0, 0, -8]} size={[110, 110, 8]} color={FLOOR} />
      <Box at={[0, 0, 0]} size={[6, 110, 70]} color={WALL} />
      <Box at={[6, 0, 0]} size={[104, 6, 70]} color={WALL} />
      {/* Janela na parede da esquerda e porta na do fundo. */}
      <Box at={[6, 40, 26]} size={[1, 40, 28]} color={GLASS} />
      <Box at={[74, 6, 0]} size={[24, 1, 50]} color={CORAL} />
      {/* Mesa de reunião com duas cadeiras. */}
      <Box at={[28, 40, 0]} size={[10, 10, 16]} color={DARK} />
      <Box at={[50, 52, 0]} size={[8, 8, 22]} color={DARK} />
      <Box at={[34, 34, 22]} size={[40, 44, 5]} color={WOOD} />
      <Box at={[82, 50, 0]} size={[14, 14, 14]} color={CORAL} />
      <Box at={[48, 88, 0]} size={[14, 14, 14]} color={CORAL} />
      <Box at={[12, 90, 0]} size={[10, 10, 12]} color={YELLOW} />
      <Box at={[10, 88, 12]} size={[14, 14, 16]} color={GREEN} />
    </>
  );
}

function Workstation() {
  return (
    <>
      {/* Pés, tampo, monitor, teclado, caneca e cadeira. */}
      <Box at={[4, 4, 0]} size={[8, 8, 40]} color={DARK} />
      <Box at={[98, 4, 0]} size={[8, 8, 40]} color={DARK} />
      <Box at={[4, 46, 0]} size={[8, 8, 40]} color={DARK} />
      <Box at={[98, 46, 0]} size={[8, 8, 40]} color={DARK} />
      <Box at={[0, 0, 40]} size={[110, 58, 7]} color={WOOD} />
      <Box at={[48, 12, 47]} size={[18, 14, 3]} color={DARK} />
      <Box at={[54, 16, 50]} size={[6, 4, 12]} color={DARK} />
      <Box at={[28, 16, 58]} size={[58, 5, 38]} color={DARK} />
      <Box at={[31, 21, 61]} size={[52, 1, 32]} color={GLASS} />
      <Box at={[36, 34, 47]} size={[40, 14, 3]} color={WALL} />
      <Box at={[90, 30, 47]} size={[10, 10, 12]} color={CORAL} />
      <Box at={[52, 82, 0]} size={[6, 6, 24]} color={DARK} />
      <Box at={[40, 70, 24]} size={[30, 30, 8]} color={CORAL} />
      <Box at={[40, 94, 32]} size={[30, 6, 34]} color={CORAL} />
    </>
  );
}

function Vehicle() {
  return (
    <>
      <Box at={[0, 0, 12]} size={[130, 60, 28]} color={CORAL} />
      <Box at={[24, 4, 40]} size={[70, 52, 28]} color={GLASS} />
      <Box at={[22, 2, 68]} size={[74, 56, 6]} color={CORAL} />
      <Box at={[56, 56, 40]} size={[5, 1, 28]} color={CORAL} />
      {/* Faróis na frente. */}
      <Box at={[130, 6, 26]} size={[2, 12, 8]} color={YELLOW} />
      <Box at={[130, 42, 26]} size={[2, 12, 8]} color={YELLOW} />
      <Box at={[100, 60, 30]} size={[10, 1, 3]} color={WALL} />
      <Wheel x={28} y={61} z={14} />
      <Wheel x={102} y={61} z={14} />
    </>
  );
}

function Equipment() {
  return (
    <>
      {/* A caixa de periféricos, aberta, com o que há dentro aparecendo. */}
      <Box at={[0, 0, 0]} size={[6, 90, 52]} color={WOOD} />
      <Box at={[6, 0, 0]} size={[84, 6, 52]} color={WOOD} />
      <Box at={[6, 6, 0]} size={[84, 84, 6]} color={WOOD} />
      <Box at={[16, 18, 6]} size={[28, 24, 66]} color={PURPLE} />
      <Box at={[50, 12, 6]} size={[26, 26, 54]} color={GREEN} />
      <Box at={[20, 52, 6]} size={[32, 26, 52]} color={DARK} />
      <Box at={[60, 48, 6]} size={[22, 28, 62]} color={YELLOW} />
      <Box at={[90, 0, 0]} size={[6, 96, 46]} color={CORAL} />
      <Box at={[0, 90, 0]} size={[90, 6, 46]} color={CORAL} />
      <Box at={[96, 30, 16]} size={[1, 36, 14]} color={WALL} />
    </>
  );
}

// Todos os quadros têm a mesma proporção, para a altura não mudar ao trocar de categoria. A sala é
// um desenho maior, por isso o quadro dela é mais folgado e ela aparece do tamanho das outras.
const ART: Record<Category, { Scene: () => React.JSX.Element; viewBox: string }> = {
  room: { Scene: Room, viewBox: '-108 -74.5 216 197' },
  workstation: { Scene: Workstation, viewBox: '-69 -77 180 164' },
  vehicle: { Scene: Vehicle, viewBox: '-59 -71 180 164' },
  equipment: { Scene: Equipment, viewBox: '-90 -61.5 180 164' },
};

/** RF16: ilustração em 3D da categoria no cadastro; é só reforço visual. */
export function CategoryArt({
  category,
  className = 'mx-auto w-full max-w-96',
}: {
  category: Category;
  /** Dentro de botão, precisa de uma classe `size-`: sem ela o Shadcn encolhe o SVG para 16 px. */
  className?: string;
}) {
  const { Scene, viewBox } = ART[category];
  return (
    <svg data-category={category} viewBox={viewBox} aria-hidden="true" className={className}>
      <Scene />
    </svg>
  );
}
