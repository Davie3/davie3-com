import { AnalyticsProvider } from '@/components/analytics/analytics-provider';
import { AppFooter } from '@/components/layout/app-footer';
import { AppHeader } from '@/components/layout/app-header';
import { LeftSidebar } from '@/components/layout/left-sidebar';
import { RightSidebar } from '@/components/layout/right-sidebar';
import { StructuredData } from '@/components/seo/structured-data';
import { AnimatedBackground } from '@/components/ui/animated-background';
import { SITE_METADATA } from '@/constants/config/site-metadata';
import { fontVariables } from '@/lib/fonts';
import { shouldEnableAnalytics } from '@/lib/utils/environment';

import type { Metadata, Viewport } from 'next';
import type { JSX } from 'react';
import './globals.css';

export const metadata: Metadata = SITE_METADATA;

/**
 * `viewport-fit=cover` lets content extend into the iOS safe-area (notch /
 * home indicator); components opt back in with `env(safe-area-inset-*)`.
 */
export const viewport: Viewport = {
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): JSX.Element {
  return (
    <html lang="en" className="h-full">
      <head>
        <StructuredData websiteVariant="full" />
        {/* Preconnect hints for analytics domains */}
        {shouldEnableAnalytics && (
          <link
            rel="preconnect"
            href="https://static.cloudflareinsights.com"
            crossOrigin="anonymous"
          />
        )}

        {/* Speculation rules for internal route prefetching */}
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              prerender: [
                {
                  where: { href_matches: '/about' },
                  eagerness: 'moderate',
                },
                {
                  where: { href_matches: '/portfolio' },
                  eagerness: 'moderate',
                },
                {
                  where: { href_matches: '/contact' },
                  eagerness: 'conservative',
                },
              ],
              prefetch: [
                {
                  where: { href_matches: '/privacy' },
                  eagerness: 'conservative',
                },
              ],
            }),
          }}
        />
      </head>
      <body
        className={`${fontVariables} flex min-h-screen flex-col bg-black pt-16 text-white antialiased`}
      >
        {/* Skip to main content link for keyboard navigation */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:font-semibold"
        >
          Skip to main content
        </a>
        <div className="flex flex-1 flex-col">
          <AnimatedBackground />
          <AppHeader />
          <LeftSidebar />
          <RightSidebar />
          {/* Pages render their own <main>; this is the skip link's target. */}
          <div id="main-content" className="container mx-auto px-6 pb-2 md:px-12 lg:px-24">
            {children}
          </div>
          <AppFooter />
        </div>
        {/* Analytics provider - controlled by ENABLE_ANALYTICS env var */}
        {shouldEnableAnalytics && <AnalyticsProvider />}
      </body>
    </html>
  );
}
