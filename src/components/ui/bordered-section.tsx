import { cn } from '@/lib/utils/class-utils';

import type { JSX, ReactNode } from 'react';

type BorderedSectionProps = {
  label: string;
  heading: string;
  headingLevel?: 'h2' | 'h3';
  borderSide?: 'left' | 'top';
  children?: ReactNode;
  className?: string;
};

export function BorderedSection({
  label,
  heading,
  headingLevel = 'h2',
  borderSide = 'left',
  children,
  className,
}: BorderedSectionProps): JSX.Element {
  const HeadingTag = headingLevel;

  return (
    <section
      className={cn(
        'pl-8',
        borderSide === 'left' && 'border-l-4',
        borderSide === 'top' && 'border-t-4 pt-8 pl-0',
        className,
      )}
    >
      {/* Section label */}
      <span className="mb-2 block text-sm tracking-wider uppercase">{label}</span>

      {/* Section heading */}
      <HeadingTag
        className={cn(
          headingLevel === 'h2' && 'text-3xl md:text-4xl',
          headingLevel === 'h3' && 'text-2xl md:text-3xl',
        )}
      >
        {heading}
      </HeadingTag>

      {/* Optional children content */}
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
