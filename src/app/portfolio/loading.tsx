import { ProjectCardSkeleton } from '@/components/ui/loading-skeleton';

import type { JSX } from 'react';

/**
 * Loading component for the portfolio page.
 *
 * @returns The rendered loading state.
 */
export default function Loading(): JSX.Element {
  return (
    <main className="container mx-auto max-w-6xl px-4 py-16">
      {/* Hero Section Skeleton */}
      <section className="relative mb-16">
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r" />
        <div className="glass relative animate-pulse rounded-3xl p-8 md:p-12">
          <div className="mb-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-gradient-to-r" />
            <div>
              <div className="mb-2 h-10 w-48 rounded" />
              <div className="h-4 w-64 rounded" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-4 w-full rounded" />
            <div className="h-4 w-5/6 rounded" />
            <div className="h-4 w-4/6 rounded" />
          </div>
        </div>
      </section>

      {/* Projects Section Skeleton */}
      <section>
        <div className="mb-8">
          <div className="mb-2 h-8 w-48 animate-pulse rounded" />
          <div className="h-4 w-64 animate-pulse rounded" />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </main>
  );
}
