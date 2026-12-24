'use client';

import { ArrowLeft } from 'lucide-react';

import type { JSX, ReactNode } from 'react';

type BackButtonProps = {
  className?: string;
  children: ReactNode;
};

/** Goes one step back in the browser history. */
export function BackButton({ className, children }: BackButtonProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={() => {
        window.history.back();
      }}
      className={className}
    >
      <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
      <span>{children}</span>
    </button>
  );
}
