import { House } from 'lucide-react';
import Link from 'next/link';

import { BackButton } from '@/components/ui/back-button';
import { PageTransition } from '@/components/ui/page-transition';
import { NOT_FOUND_PAGE } from '@/constants/config/error-pages-config';

import type { JSX } from 'react';

/**
 * Custom 404 error page component.
 *
 * @returns The rendered 404 page.
 */
export default function NotFound(): JSX.Element {
  return (
    <PageTransition>
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="max-w-2xl text-center">
          {/* 404 Animation */}
          <div className="relative mb-8">
            <div
              style={{ fontSize: NOT_FOUND_PAGE.HEADING_SIZE.MOBILE }}
              className="animate-pulse bg-gradient-to-r from-electric-cyan to-safety-orange bg-clip-text font-bold text-transparent md:hidden"
            >
              {NOT_FOUND_PAGE.HEADING_404}
            </div>
            <div
              style={{ fontSize: NOT_FOUND_PAGE.HEADING_SIZE.DESKTOP }}
              className="hidden animate-pulse bg-gradient-to-r from-electric-cyan to-safety-orange bg-clip-text font-bold text-transparent md:block"
            >
              {NOT_FOUND_PAGE.HEADING_404}
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan/20 to-safety-orange/20 blur-3xl" />
          </div>

          {/* Error Message */}
          <h1 className="mb-4 text-3xl font-bold md:text-4xl">{NOT_FOUND_PAGE.TITLE}</h1>
          <p className="mx-auto mb-8 max-w-md text-lg">{NOT_FOUND_PAGE.DESCRIPTION}</p>

          {/* Action Buttons */}
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-lg border-2 px-6 py-3 font-bold tracking-wide uppercase shadow-lg transition-all duration-200 active:scale-95"
            >
              <House className="h-5 w-5" />
              <span>{NOT_FOUND_PAGE.BUTTONS.HOME}</span>
            </Link>
            <BackButton className="group inline-flex items-center gap-2 rounded-lg border-2 bg-transparent px-6 py-3 font-bold tracking-wide uppercase transition-all duration-200 active:scale-95">
              {NOT_FOUND_PAGE.BUTTONS.BACK}
            </BackButton>
          </div>

          {/* Helpful Links */}
          <div className="mt-12 border-t pt-8">
            <p className="mb-4 text-sm">{NOT_FOUND_PAGE.HELPFUL_LINKS_LABEL}</p>
            <div className="flex flex-wrap justify-center gap-4">
              {NOT_FOUND_PAGE.NAVIGATION_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
