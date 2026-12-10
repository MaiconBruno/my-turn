import { cn } from 'cn';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

const STEPS = ['Categoria', 'Recurso', 'Data e horário', 'Confirmar'];

export type Step = 1 | 2 | 3 | 4;

/** Para onde o botão leva: sempre um passo antes. */
interface Back {
  label: string;
  onClick: () => void;
}

/**
 * Onde a pessoa está no fluxo de reserva (FE-23), numa linha que se preenche, centralizada. Do
 * segundo passo em diante há um botão para voltar um.
 */
export function Steps({ current, back }: { current: Step; back?: Back }) {
  return (
    <div className="flex flex-col gap-3">
      {back && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={back.onClick}
        >
          ‹ {back.label}
        </Button>
      )}
      <ol aria-label="Passos" className="mx-auto flex w-full max-w-3xl text-xs sm:text-sm">
        {STEPS.map((label, index) => {
          const step = index + 1;
          return (
            <li
              key={label}
              aria-current={step === current ? 'step' : undefined}
              className={cn(
                'relative flex flex-1 flex-col items-center gap-2 text-center',
                step === current ? 'font-semibold' : 'text-muted-foreground',
              )}
            >
              {/* Trecho da linha que chega neste passo, vindo do anterior. */}
              {index > 0 && (
                <span
                  aria-hidden="true"
                  data-slot="step-line"
                  className="absolute top-3.5 right-1/2 h-1 w-full -translate-y-1/2 bg-border"
                >
                  <span
                    className={cn(
                      'block h-full bg-primary transition-[width] duration-300',
                      step <= current ? 'w-full' : 'w-0',
                    )}
                  />
                </span>
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'z-10 flex size-7 items-center justify-center rounded-full border-2',
                  step <= current
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card',
                )}
              >
                {step < current ? <Check className="size-4" /> : step}
              </span>
              {label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
