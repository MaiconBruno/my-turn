import { Tooltip } from 'radix-ui';
import { useState, type ReactNode } from 'react';

/**
 * Botão "?" com um texto curto de ajuda. Abre com o mouse, o teclado e também com clique ou toque,
 * que o tooltip padrão ignora (RNF14).
 */
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root open={open} onOpenChange={setOpen}>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label={label}
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-muted-foreground text-xs text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={4}
            collisionPadding={8}
            className="z-50 max-w-64 rounded-md bg-foreground px-3 py-2 text-xs text-background shadow-md"
          >
            {children}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
