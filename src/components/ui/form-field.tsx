import { cn } from '@/lib/utils/class-utils';

import { Label } from './label';

import type { ComponentProps, JSX, ReactNode } from 'react';

type FormFieldProps = {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  helperText?: string;
  className?: string;
  children: ReactNode;
} & ComponentProps<'div'>;

export function FormField({
  label,
  name,
  error,
  required = false,
  helperText,
  className,
  children,
  ...props
}: FormFieldProps): JSX.Element {
  return (
    <div className={cn('space-y-2', className)} {...props}>
      <Label htmlFor={name} required={required} helperText={!error ? helperText : undefined}>
        {label}
      </Label>

      {children}

      {error && (
        <p
          id={`${name}-error`}
          className="animate-[fadeInUp_0.2s_ease-out] text-sm font-medium"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
