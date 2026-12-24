import { cn } from '@/lib/utils/class-utils';

import type { ButtonVariant, ButtonSize } from '@/types/ui-types';
import type { ComponentProps, JSX, ReactNode } from 'react';

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
  children: ReactNode;
} & ComponentProps<'button'>;

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconPosition = 'left',
  className,
  disabled,
  children,
  ...props
}: ButtonProps): JSX.Element {
  // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- intentional: disabled OR loading (boolean logic)
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={cn(
        // Base styles
        'relative flex-center inline-flex gap-2.5',
        'text-sm font-bold tracking-wide uppercase',
        'rounded-lg border-2 transition-all duration-200',
        'group overflow-hidden',

        // Size variants
        size === 'sm' && 'px-4 py-2 text-xs',
        size === 'md' && 'px-6 py-3.5 text-sm',
        size === 'lg' && 'px-8 py-4 text-base',

        // Variant styles
        variant === 'primary' && 'shadow-lg',
        variant === 'outline' && 'bg-transparent',
        variant === 'ghost' && 'border-transparent bg-transparent',
        !isDisabled && 'active:scale-95',

        // Disabled state
        isDisabled && 'cursor-not-allowed opacity-50',

        className,
      )}
      aria-busy={loading}
      {...props}
    >
      {/* Loading spinner */}
      {/* <span>s, not <div>s: a <button> may only contain phrasing content */}
      <span aria-live="polite" aria-atomic="true">
        {loading && (
          <span className="absolute inset-0 flex-center bg-inherit">
            <svg
              className="h-5 w-5 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="sr-only">Loading...</span>
          </span>
        )}
      </span>

      {/* Content */}
      <span
        className={cn('inline-flex items-center gap-2', loading && 'invisible')}
        aria-hidden={loading}
      >
        {icon && iconPosition === 'left' && <span className="inline-flex">{icon}</span>}
        {children}
        {icon && iconPosition === 'right' && <span className="inline-flex">{icon}</span>}
      </span>

      {/* Shimmer effect on hover (only for primary) */}
      {variant === 'primary' && !isDisabled && (
        <span
          className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
