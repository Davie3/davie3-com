import { cn } from '@/lib/utils/class-utils';

import type { InputVariant } from '@/types/ui-types';
import type { ComponentProps, JSX } from 'react';

type TextareaProps = {
  variant?: InputVariant;
  error?: string;
  maxLength?: number;
  /** Current length, shown as `charCount/maxLength` when both are set. */
  charCount?: number;
  className?: string;
} & ComponentProps<'textarea'>;

export function Textarea({
  variant = 'default',
  error,
  maxLength,
  charCount,
  className,
  disabled,
  ...props
}: TextareaProps): JSX.Element {
  const showCounter = charCount !== undefined && maxLength !== undefined;

  return (
    <div className="group relative w-full">
      <textarea
        disabled={disabled}
        maxLength={maxLength}
        className={cn(
          // Base styles
          'w-full rounded-lg px-4 py-3.5 font-medium',
          'backdrop-blur-sm',
          'border-2 transition-all duration-200',
          'min-h-[120px] resize-y outline-none focus:ring-2',

          // Variant styles
          variant === 'default' && 'focus:shadow-[0_0_12px_rgba(0,212,255,0.15)]',

          // Disabled state
          disabled && 'cursor-not-allowed opacity-50',

          // Extra padding for char counter
          showCounter && 'pb-8',

          className,
        )}
        aria-invalid={variant === 'error'}
        aria-describedby={
          error
            ? props.id
              ? `${props.id}-error`
              : undefined
            : showCounter
              ? props.id
                ? `${props.id}-char-count`
                : undefined
              : undefined
        }
        {...props}
      />

      {/* Character counter */}
      {showCounter && props.id && (
        <div
          id={`${props.id}-char-count`}
          className="absolute right-3 bottom-2 font-mono text-xs"
          aria-live="polite"
          aria-atomic="true"
        >
          {charCount}/{maxLength}
        </div>
      )}
    </div>
  );
}
