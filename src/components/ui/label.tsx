'use client';

import { forwardRef } from 'react';

import { cn } from '@/lib/utils/class-utils';

import type { ReactNode } from 'react';

type LabelProps = {
  htmlFor?: string;
  required?: boolean;
  helperText?: string;
  className?: string;
  children: ReactNode;
} & React.LabelHTMLAttributes<HTMLLabelElement>;

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ htmlFor, required, helperText, className, children, ...props }, ref) => {
    return (
      <div className="space-y-1">
        <label
          ref={ref}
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
            <span className="ml-0.5 font-bold" aria-label="required">
              *
            </span>
          )}
        </label>
        {helperText && <p className="text-xs transition-colors duration-200">{helperText}</p>}
      </div>
    );
  },
);

Label.displayName = 'Label';
