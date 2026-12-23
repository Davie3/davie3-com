import { cacheLife } from 'next/cache';
import Link from 'next/link';

import { SOCIAL_LINKS_DATA } from '@/constants/config/social-config';
import { UI_MESSAGES } from '@/constants/shared';
import { FOOTER_CONFIG } from '@/constants/ui-components';
import { INTERNAL_ROUTES } from '@/constants/urls';
import { getSocialIcon } from '@/utils/social-icons';

import type { JSX } from 'react';

/**
 * "2025-<this year>". Cached so the prerendered shell can read the clock;
 * the year is re-checked daily.
 */
// eslint-disable-next-line @typescript-eslint/require-await -- 'use cache' functions must be async
async function CopyrightYears(): Promise<JSX.Element> {
  'use cache';
  cacheLife('days');

  const currentYear = new Date().getFullYear();
  const yearText =
    currentYear !== FOOTER_CONFIG.STARTING_YEAR
      ? `${FOOTER_CONFIG.STARTING_YEAR.toString()}-${currentYear.toString()}`
      : currentYear.toString();

  return <>{yearText}</>;
}

export function AppFooter(): JSX.Element {
  return (
    <footer className="footer-enter mt-auto w-full py-16 pb-8">
      <div className="container mx-auto max-w-7xl px-6">
        {/* Mobile Social Links */}
        <div className="mb-12 md:hidden">
          <nav className="flex justify-center gap-6" aria-label="Social media links">
            {SOCIAL_LINKS_DATA.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-12 items-center justify-center border transition-all duration-300"
                aria-label={link.name}
              >
                {getSocialIcon(link.iconName, 20)}
              </a>
            ))}
          </nav>
        </div>

        {/* Footer Content - Industrial Design */}
        <div className="border-t-0 pt-10 lg:border-t-4 lg:pt-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            {/* Left - Branding */}
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center border-2">
                <span className="text-lg font-bold">DG</span>
              </div>
              <div>
                <a
                  href="https://github.com/Davie3"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-block font-semibold transition-colors duration-300"
                >
                  David Griffin
                </a>
                <p className="text-sm">System Development Engineer</p>
              </div>
            </div>

            {/* Right - Copyright & Links */}
            <div className="flex flex-col items-start gap-3 md:items-end">
              <div className="flex items-center gap-2 text-sm">
                <span>{UI_MESSAGES.FOOTER_AI_CREDIT}</span>
                <span>🤖</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <p>
                  © <CopyrightYears /> All Rights Reserved
                </p>
                <span>•</span>
                <Link
                  href={INTERNAL_ROUTES.PRIVACY}
                  className="border-b transition-colors duration-300"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
