import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';

import { cn } from '@/lib/utils/class-utils';

import type { AlertVariant } from '@/types/ui-types';
import type { ComponentProps, JSX, ReactNode } from 'react';

type AlertProps = {
  variant?: AlertVariant;
  /** Shows a dismiss button; the parent hides the alert in this callback. */
  onDismiss?: () => void;
  className?: string;
  children: ReactNode;
} & ComponentProps<'div'>;

const ICONS = {
  success: CircleCheck,
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info,
} as const;

export function Alert({
  variant = 'info',
  onDismiss,
  className,
  children,
  ...props
}: AlertProps): JSX.Element {
  const Icon = ICONS[variant];

  return (
    <div
      role="alert"
      className={cn(
        // Base styles
        'relative rounded-lg border-2 p-4',
        'flex items-start gap-3',
        'animate-[slideIn_0.3s_ease-out]',
        className,
      )}
      {...props}
    >
      {/* Icon */}
      <div className="mt-0.5 flex-shrink-0">
        <Icon className="h-5 w-5" />
      </div>

      {/* Content */}
      <div className="flex-1 text-sm leading-relaxed font-medium">{children}</div>

      {/* Dismiss button */}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="flex-shrink-0 rounded p-1 transition-colors duration-200 hover:bg-white/10 focus:ring-2 focus:outline-none"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
