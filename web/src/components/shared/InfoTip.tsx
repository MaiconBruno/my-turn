import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Botão "?" com um texto curto de ajuda. Abre com o mouse, o teclado e também com clique ou toque,
 * que o tooltip padrão ignora (RNF14).
 */
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            aria-label={label}
            className="size-5 rounded-full border-muted-foreground text-xs text-muted-foreground shadow-none hover:text-foreground"
            // Sem isto, o Radix fecha o texto no mesmo toque que deveria abri-lo.
            onPointerDown={(event) => {
              event.preventDefault();
            }}
            onClick={(event) => {
              event.preventDefault();
              setOpen(true);
            }}
          >
            <span aria-hidden>?</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={4} collisionPadding={8} className="max-w-64">
          {children}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
