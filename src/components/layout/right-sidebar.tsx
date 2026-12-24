import type { JSX } from 'react';

export function RightSidebar(): JSX.Element {
  return (
    <aside
      className="sidebar-enter-right vt-right-sidebar fixed right-10 bottom-0 z-40 hidden w-10 flex-col items-center md:flex"
      aria-label="Developer signature"
    >
      <div
        className="writing-mode-vertical p-2 text-sm text-electric-cyan transition-all duration-300 hover:-translate-y-1 hover:text-safety-orange"
        aria-hidden="true"
      >
        Davie3 / David Griffin
      </div>
      <div className="mt-6 h-24 w-px bg-silver" aria-hidden="true"></div>
    </aside>
  );
}
