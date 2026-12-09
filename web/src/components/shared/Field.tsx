import type { ComponentProps, ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type FieldProps = ComponentProps<'input'> & {
  label: string;
  error?: string;
  /** Ajuda ao lado do rótulo, fora dele para não entrar no nome do campo. */
  hint?: ReactNode;
};

/** Campo com rótulo e erro ligados ao input, para leitor de tela e teste. */
export function Field({ label, error, hint, id, ...props }: FieldProps) {
  const errorId = `${id}-erro`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <Label htmlFor={id}>{label}</Label>
        {hint}
      </div>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="border-0 bg-muted shadow-none focus-visible:bg-background"
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
