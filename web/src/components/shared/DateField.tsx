import { useState, type Ref } from 'react';
import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatLongDay } from '@/lib/date';
import { cn } from '@/lib/utils';
import { FIELD_CLASS } from './field-style';

interface Props {
  id: string;
  label: string;
  /** Dia escolhido, `AAAA-MM-DD`; vazio quando ainda não escolheu. */
  value: string;
  onChange: (day: string) => void;
  error?: string;
  /** Para o react-hook-form levar o foco ao campo com erro. */
  buttonRef?: Ref<HTMLButtonElement>;
}

/**
 * Campo de data da reserva (R.10, ADR 0011): o botão mostra o dia por extenso e abre o
 * `AgendaCalendar` num popover. O valor continua `AAAA-MM-DD`, sem passar por fuso (RNF19).
 */
export function DateField({ id, label, value, onChange, error, buttonRef }: Props) {
  const [open, setOpen] = useState(false);
  const errorId = `${id}-erro`;
  const valueId = `${id}-valor`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            ref={buttonRef}
            type="button"
            variant="ghost"
            aria-invalid={error ? true : undefined}
            // O nome do botão é o rótulo; o dia escolhido vai na descrição para o leitor de tela anunciar.
            aria-describedby={error ? `${valueId} ${errorId}` : valueId}
            className={cn(
              'h-9 justify-start px-3 font-normal hover:bg-field',
              FIELD_CLASS,
              !value && 'text-muted-foreground',
            )}
          >
            <span id={valueId}>{value ? formatLongDay(value) : 'Escolha o dia'}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto border-0 p-2 shadow-(--shadow-card)">
          <AgendaCalendar
            date={value}
            onSelect={(day) => {
              onChange(day);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
