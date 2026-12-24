'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { Route } from 'next';
import type { JSX } from 'react';

type NavLinkProps = {
  href: Route;
  children: React.ReactNode;
  className?: string;
};

export function NavLink({ href, children, className }: NavLinkProps): JSX.Element {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link href={href} className={className} aria-current={isActive ? 'page' : undefined}>
      {children}
      {isActive && (
        <span
          className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 transform rounded-full bg-electric-cyan"
          aria-hidden="true"
        />
      )}
    </Link>
  );
}
