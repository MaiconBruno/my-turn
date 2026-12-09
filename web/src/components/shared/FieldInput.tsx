import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { FIELD_CLASS } from './field-style';

/** `Input` do Shadcn no padrão dos campos (ADR 0017), para usos sem rótulo próprio. */
export function FieldInput({ className, ...props }: ComponentProps<'input'>) {
  return <Input className={cn(FIELD_CLASS, className)} {...props} />;
}
