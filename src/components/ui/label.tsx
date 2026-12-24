import { cn } from '@/lib/utils/class-utils';

import type { ComponentProps, JSX, ReactNode } from 'react';

type LabelProps = {
  htmlFor?: string;
  required?: boolean;
  helperText?: string;
  className?: string;
  children: ReactNode;
} & ComponentProps<'label'>;

export function Label({
  htmlFor,
  required,
  helperText,
  className,
  children,
  ...props
}: LabelProps): JSX.Element {
  return (
    <div className="space-y-1">
      <label
        htmlFor={htmlFor}
        className={cn(
          'block text-sm font-medium tracking-wide transition-colors duration-200',
          'relative inline-flex items-center gap-1',
          className,
        )}
        {...props}
      >
        {children}
        {required && (
          // The field's `required` attribute is what assistive tech announces
          <span className="ml-0.5 font-bold" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {helperText && <p className="text-xs transition-colors duration-200">{helperText}</p>}
    </div>
  );
}
