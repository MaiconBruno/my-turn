import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CategoryArt } from '@/features/resources/components/CategoryArt';
import { CATEGORY_GROUP_LABELS } from '@/features/resources/groups';
import type { Category } from '@/features/resources/types';
import { cn } from '@/lib/utils';
import { ShowcasePanel } from './ShowcasePanel';

/** Tempo de cada categoria na tela. */
export const SHOWCASE_INTERVAL = 3500;

const SLIDES: { category: Category; text: string }[] = [
  { category: 'room', text: 'Para as reuniões e conversas da equipe.' },
  { category: 'workstation', text: 'Um lugar para trabalhar quando precisar.' },
  { category: 'vehicle', text: 'Para os deslocamentos do trabalho.' },
  { category: 'equipment', text: 'O que a tarefa pede, na hora marcada.' },
];

// Quem pede menos movimento ao sistema não vê a troca automática.
const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * RNF33: apresentação do login, com os desenhos em 3D das categorias se alternando. Escolher uma
 * categoria interrompe a troca automática.
 */
export function LoginShowcase() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(() => !prefersReducedMotion());

  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => {
      setActive((index) => (index + 1) % SLIDES.length);
    }, SHOWCASE_INTERVAL);
    return () => {
      clearInterval(timer);
    };
  }, [auto]);

  return (
    <ShowcasePanel label="Categorias de recursos">
      <div className="relative h-40 w-full motion-safe:animate-float sm:h-52 lg:h-[26rem] lg:max-w-xl">
        {SLIDES.map(({ category }, index) => (
          <div
            key={category}
            data-active={index === active}
            className={cn(
              'absolute inset-0 transition-all duration-700 ease-out motion-reduce:transition-none',
              index === active && 'translate-x-0 scale-100 opacity-100',
              index !== active && 'scale-90 opacity-0',
              // Quem já passou sai pela esquerda; quem vem entra pela direita.
              index < active && '-translate-x-12',
              index > active && 'translate-x-12',
            )}
          >
            <CategoryArt category={category} className="size-full" />
          </div>
        ))}
      </div>

      {/* As legendas ocupam a mesma célula, para a altura não mudar a cada troca. */}
      <div className="grid">
        {SLIDES.map(({ category, text }, index) => (
          <div
            key={category}
            className={cn(
              'col-start-1 row-start-1 transition-opacity duration-700 motion-reduce:transition-none',
              index !== active && 'invisible opacity-0',
            )}
          >
            <p className="text-xl font-semibold lg:text-2xl">{CATEGORY_GROUP_LABELS[category]}</p>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1">
        {SLIDES.map(({ category }, index) => (
          <Button
            key={category}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={CATEGORY_GROUP_LABELS[category]}
            aria-pressed={index === active}
            onClick={() => {
              setActive(index);
              setAuto(false);
            }}
          >
            <span
              aria-hidden="true"
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                index === active ? 'w-6 bg-primary' : 'w-2 bg-input',
              )}
            />
          </Button>
        ))}
      </div>
    </ShowcasePanel>
  );
}
