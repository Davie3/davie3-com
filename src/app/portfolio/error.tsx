'use client';

import { CircleAlert, RefreshCw } from 'lucide-react';

import type { JSX } from 'react';

type ErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

/**
 * Error boundary component for the portfolio page.
 *
 * @param error - The error that occurred.
 * @param retry - Re-fetches and re-renders the page (`reset` would only re-render).
 * @returns The rendered error state.
 */
export default function Error({ error, retry }: ErrorProps): JSX.Element {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-16">
      <section id="portfolio-error" className="text-center">
        <div className="mb-4 flex justify-center">
          <CircleAlert className="h-16 w-16" />
        </div>
        <h1 className="mb-4 text-4xl font-bold">Failed to Load Portfolio</h1>
        <p className="mb-6 text-lg">
          Something went wrong while loading this page. Please try again.
        </p>
        <button
          type="button"
          onClick={retry}
          className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
        {process.env.NODE_ENV === 'development' && (
          <details className="mt-8 text-left">
            <summary className="cursor-pointer text-sm">Error Details (Development)</summary>
            <pre className="mt-2 overflow-auto rounded p-4 text-xs">{error.message}</pre>
          </details>
        )}
      </section>
    </main>
  );
}
