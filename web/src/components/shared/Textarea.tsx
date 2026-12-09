import type { ComponentProps } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { FIELD_CLASS } from './field-style';

type Props = ComponentProps<'textarea'> & {
  label: string;
  error?: string;
};

/** Campo de várias linhas com rótulo e erro ligados, no padrão dos campos (ADR 0017). */
export function Textarea({ label, error, id, className, ...props }: Props) {
  const errorId = `${id}-erro`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'min-h-16 w-full px-3 py-2 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          FIELD_CLASS,
          className,
        )}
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
