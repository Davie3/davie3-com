import Link from 'next/link';

import { ANIMATE_DELAY_CLASSES } from '@/constants/config/animation-config';
import { NAV_LINKS, type NavLink } from '@/constants/config/navigation-config';

import { ClientMobileNav } from './client-mobile-nav';
import { NavLink as ClientNavLink } from './nav-link';

import type { JSX } from 'react';

/**
 * Server-side header component with CSS-only animations. The active-link
 * marker and the mobile menu are the only client components inside it.
 */
export function AppHeader(): JSX.Element {
  return (
    <header className="glass app-header-animation vt-site-header fixed top-0 right-0 left-0 z-50 border-b">
      <nav
        className="container mx-auto flex items-center justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))]"
        aria-label="Main navigation"
      >
        <Link href="/" className="group flex items-center gap-2" aria-label="DG - Go to homepage">
          <div className="flex h-10 w-10 items-center justify-center transition-all duration-300">
            <span className="text-lg font-bold">DG</span>
          </div>
        </Link>

        <div className="hidden md:block">
          <ul className="flex items-center gap-4">
            {NAV_LINKS.map((link: NavLink, index) => (
              <li key={link.name} className={`nav-item ${ANIMATE_DELAY_CLASSES[index]}`}>
                <ClientNavLink
                  href={link.href}
                  target={link.openInNewTab ? '_blank' : undefined}
                  rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
                  className="relative px-5 py-3 font-medium transition-all duration-300"
                >
                  {link.name}
                </ClientNavLink>
              </li>
            ))}
          </ul>
        </div>

        <ClientMobileNav />
      </nav>
    </header>
  );
}
