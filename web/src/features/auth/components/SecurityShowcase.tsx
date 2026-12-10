import { Box, type Shades } from '@/features/resources/components/CategoryArt';
import { ShowcasePanel } from './ShowcasePanel';

const CORAL: Shades = ['#ffa98c', '#fb7b52', '#d95f39'];
const STEEL: Shades = ['#e4e4e9', '#bcbcc6', '#9696a2'];
const YELLOW: Shades = ['#ffe08a', '#fbbf24', '#d99a0b'];
const DARK: Shades = ['#6b6b76', '#4a4a55', '#34343d'];

function Padlock() {
  return (
    <svg viewBox="-40 -120 132 190" className="size-full">
      <Box at={[0, 0, 0]} size={[90, 30, 70]} color={CORAL} />
      {/* O arco: duas hastes e a travessa. */}
      <Box at={[14, 8, 70]} size={[14, 14, 40]} color={STEEL} />
      <Box at={[62, 8, 70]} size={[14, 14, 40]} color={STEEL} />
      <Box at={[14, 8, 110]} size={[62, 14, 12]} color={STEEL} />
      {/* Buraco da fechadura. */}
      <Box at={[42, 30, 20]} size={[6, 1, 18]} color={DARK} />
      <Box at={[39, 30, 36]} size={[12, 1, 12]} color={DARK} />
    </svg>
  );
}

function Key() {
  return (
    <svg viewBox="-8 -33 78 76" className="size-full">
      <Box at={[0, 0, 8]} size={[8, 6, 14]} color={YELLOW} />
      <Box at={[0, 0, 0]} size={[30, 6, 8]} color={YELLOW} />
      <Box at={[0, 0, 22]} size={[30, 6, 8]} color={YELLOW} />
      <Box at={[22, 0, 8]} size={[8, 6, 14]} color={YELLOW} />
      <Box at={[56, 0, 1]} size={[6, 6, 10]} color={YELLOW} />
      <Box at={[68, 0, 1]} size={[8, 6, 10]} color={YELLOW} />
      <Box at={[30, 0, 11]} size={[46, 6, 8]} color={YELLOW} />
    </svg>
  );
}

/** RNF36: cadeado e chave em 3D na recuperação de senha; os desenhos são só reforço visual. */
export function SecurityShowcase() {
  return (
    <ShowcasePanel label="Recuperação de acesso">
      <div aria-hidden="true" className="flex h-40 justify-center sm:h-52 lg:h-[26rem]">
        <div className="relative aspect-[132/190] h-full">
          <div className="size-full motion-safe:animate-float">
            <Padlock />
          </div>
          {/* A chave flutua fora de compasso com o cadeado. */}
          <div className="absolute -right-2/5 bottom-0 aspect-[78/76] w-4/5 [animation-delay:-2.5s] motion-safe:animate-float">
            <Key />
          </div>
        </div>
      </div>
      <div>
        <p className="text-xl font-semibold lg:text-2xl">Acesso protegido</p>
        <p className="text-sm text-muted-foreground">
          O link vai só para o seu e-mail e vale uma única vez.
        </p>
      </div>
    </ShowcasePanel>
  );
}
