import { ViewTransition } from 'react';

import type { JSX, ReactNode } from 'react';

type PageTransitionProps = {
  children: ReactNode;
};

/**
 * Fades a page out and the next one in on client navigation, using React's
 * `<ViewTransition>` (classes `page-exit`/`page-enter` in globals.css).
 *
 * Wrap each page in it, not the layout: layouts persist across navigations,
 * so their enter and exit never fire. Browser back/forward doesn't animate.
 */
export function PageTransition({ children }: PageTransitionProps): JSX.Element {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
