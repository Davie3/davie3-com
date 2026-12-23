import { cn } from '@/lib/utils/class-utils';

import type { InputVariant, IconPosition } from '@/types/ui-types';
import type { ComponentProps, JSX, ReactNode } from 'react';

type InputProps = {
  variant?: InputVariant;
  icon?: ReactNode;
  iconPosition?: IconPosition;
  error?: string;
  className?: string;
} & ComponentProps<'input'>;

export function Input({
  variant = 'default',
  icon,
  iconPosition = 'left',
  error,
  className,
  disabled,
  ...props
}: InputProps): JSX.Element {
  const hasIcon = !!icon;

  return (
    <div className="group relative w-full">
      {/* Icon */}
      {hasIcon && iconPosition === 'left' && (
        <div
          className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2"
          aria-hidden="true"
        >
          <div className="transition-colors duration-200">{icon}</div>
        </div>
      )}

      {/* Input */}
      <input
        disabled={disabled}
        className={cn(
          // Base styles
          'w-full rounded-lg px-4 py-3.5 font-medium',
          'backdrop-blur-sm',
          'border-2 transition-all duration-200',
          'outline-none focus:ring-2',

          // Icon padding
          hasIcon && iconPosition === 'left' && 'pl-12',
          hasIcon && iconPosition === 'right' && 'pr-12',

          // Variant styles
          variant === 'default' && 'focus:shadow-[0_0_12px_rgba(0,212,255,0.15)]',

          // Disabled state
          disabled && 'cursor-not-allowed opacity-50',

          className,
        )}
        aria-invalid={variant === 'error'}
        aria-describedby={error ? (props.id ? `${props.id}-error` : undefined) : undefined}
        {...props}
      />

      {/* Right Icon */}
      {hasIcon && iconPosition === 'right' && (
        <div
          className="pointer-events-none absolute top-1/2 right-4 z-10 -translate-y-1/2"
          aria-hidden="true"
        >
          <div className="transition-colors duration-200">{icon}</div>
        </div>
      )}
    </div>
  );
}
