'use client';

import { forwardRef } from 'react';

import { cn } from '@/lib/utils/class-utils';

import type { InputVariant } from '@/types/ui-types';

type TextareaProps = {
  variant?: InputVariant;
  error?: string;
  maxLength?: number;
  showCharCount?: boolean;
  className?: string;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      variant = 'default',
      error,
      maxLength,
      showCharCount = false,
      className,
      disabled,
      value,
      ...props
    },
    ref,
  ) => {
    const charCount = typeof value === 'string' ? value.length : 0;
    const showCounter = showCharCount && maxLength;

    return (
      <div className="group relative w-full">
        <textarea
          ref={ref}
          disabled={disabled}
          maxLength={maxLength}
          value={value}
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
  },
);

Textarea.displayName = 'Textarea';
