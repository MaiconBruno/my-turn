import { Box, type Shades } from '@/features/resources/components/CategoryArt';
import { point } from '@/features/resources/components/isometric';

const CORAL: Shades = ['#ffa98c', '#fb7b52', '#d95f39'];
const PURPLE: Shades = ['#c9b8ff', '#a78bfa', '#8465e0'];
const GREEN: Shades = ['#8fd6a0', '#4cb368', '#378c4f'];

/** Uma pessoa: o corpo é um sólido e a cabeça, uma esfera com brilho. */
function Person({ x, y, color }: { x: number; y: number; color: Shades }) {
  const [cx, cy] = point(x + 14, y + 14, 56)
    .split(',')
    .map(Number);
  return (
    <g>
      <Box at={[x, y, 0]} size={[28, 28, 38]} color={color} />
      <circle cx={cx} cy={cy} r={17} fill="#d99a6c" />
      <circle cx={Number(cx) - 3} cy={Number(cy) - 3} r={13} fill="#f2c29b" />
    </g>
  );
}

/** UC25, RF16: ilustração em 3D da equipe nos cartões; é só reforço visual. */
export function TeamArt({ className }: { className: string }) {
  return (
    <svg data-art="team" viewBox="-70 -92 140 140" aria-hidden="true" className={className}>
      {/* De trás para a frente, para a pessoa da frente cobrir as outras. */}
      <Person x={-18} y={-18} color={PURPLE} />
      <Person x={-18} y={26} color={GREEN} />
      <Person x={26} y={-18} color={CORAL} />
    </svg>
  );
}
