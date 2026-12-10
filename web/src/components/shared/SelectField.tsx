import type { ComponentProps } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { FIELD_CLASS } from './field-style';

type Props = ComponentProps<'select'> & {
  label: string;
  options: { value: string; label: string }[];
  error?: string;
  /** Classes extras do rótulo, como o peso da letra. */
  labelClassName?: string;
};

export function SelectField({ label, options, error, id, labelClassName, ...props }: Props) {
  return (
    // `min-w-0`: sem isso, a opção mais longa alarga o campo e a tela no celular (RNF14).
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id} className={labelClassName}>
        {label}
      </Label>
      <select
        id={id}
        className={cn('h-9 w-full min-w-0 px-3 text-sm outline-none', FIELD_CLASS)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-erro` : undefined}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-erro`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
