'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import type { Route } from 'next';
import type { JSX } from 'react';

type NavLinkProps = {
  href: Route;
  children: React.ReactNode;
  target?: string;
  rel?: string;
  className?: string;
};

export function NavLink({ href, children, target, rel, className }: NavLinkProps): JSX.Element {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      target={target}
      rel={rel}
      className={className}
      aria-current={isActive ? 'page' : undefined}
    >
      {children}
      {isActive && (
        <div className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 transform rounded-full" />
      )}
    </Link>
  );
}
