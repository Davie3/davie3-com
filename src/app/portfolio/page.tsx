import { ExternalLink, GitFork, Star } from 'lucide-react';

import {
  StructuredData,
  buildCollectionPageNode,
  buildSoftwareApplicationNode,
} from '@/components/seo/structured-data';
import { BorderedSection } from '@/components/ui/bordered-section';
import { Card } from '@/components/ui/card';
import { PageTransition } from '@/components/ui/page-transition';
import { SectionHeader } from '@/components/ui/section-header';
import { PAGE_STAGGER_DELAYS } from '@/constants/config/animation-config';
import { PAGE_METADATA } from '@/constants/config/site-metadata';
import { PORTFOLIO_PAGE, PORTFOLIO_CONTENT } from '@/constants/pages/portfolio-page';
import { EXTERNAL_URLS, INTERNAL_ROUTES } from '@/constants/urls';
import { getPortfolioRepos } from '@/lib/github';

import type { Metadata } from 'next';
import type { JSX } from 'react';

export const metadata: Metadata = PAGE_METADATA.PORTFOLIO;

/** GitHub linguist language colors for indicator dots */
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Go: '#00add8',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  Ruby: '#701516',
  Java: '#b07219',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  Dart: '#00b4ab',
  PHP: '#4f5d95',
  Lua: '#000080',
};

/** Resolves the language color for a project, falling back to silver */
function getLanguageColor(language: string | null): string {
  if (!language) return 'var(--color-silver)';
  return LANGUAGE_COLORS[language] ?? 'var(--color-silver)';
}

/**
 * Renders the portfolio page, showcasing public software projects.
 * Design: Bento-box grid with varying card sizes
 *
 * @returns The rendered portfolio page.
 */
export default async function PortfolioPage(): Promise<JSX.Element> {
  const projects = await getPortfolioRepos();

  return (
    <PageTransition>
      <main className="container mx-auto max-w-7xl px-4 py-16">
        <StructuredData
          id="structured-data-portfolio"
          nodes={[
            buildCollectionPageNode({
              path: INTERNAL_ROUTES.PORTFOLIO,
              name: PORTFOLIO_PAGE.HEADING,
              description: PORTFOLIO_CONTENT.HERO_SUBTITLE,
            }),
            ...projects.map(buildSoftwareApplicationNode),
          ]}
        />
        {/* Hero Section - Editorial */}
        <section className="relative mb-16">
          <div className="space-y-6">
            <div>
              <SectionHeader
                label={PORTFOLIO_PAGE.SECTION_LABEL}
                heading={PORTFOLIO_PAGE.HEADING}
                headingLevel="h1"
                className="mb-3"
              />
              <p className="mb-4 text-xl font-semibold">{PORTFOLIO_CONTENT.HERO_SUBTITLE}</p>
            </div>

            <p className="max-w-3xl text-lg leading-relaxed md:text-xl">
              {PORTFOLIO_CONTENT.PAGE_INTRO}
            </p>
          </div>
        </section>

        {/* Projects Section - Vertical Timeline */}
        <BorderedSection
          label={PORTFOLIO_PAGE.FEATURED_LABEL}
          heading={PORTFOLIO_PAGE.FEATURED_HEADING}
          headingLevel="h2"
          className="mb-12"
        >
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => {
                const languageColor = getLanguageColor(project.language);

                return (
                  <a
                    key={project.name}
                    href={project.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="animate-stagger-fade-in group block"
                    style={{
                      animationDelay: `${(index * PAGE_STAGGER_DELAYS.PORTFOLIO_REPOS).toString()}ms`,
                    }}
                  >
                    <Card languageColor={languageColor} className="flex h-full flex-col p-4">
                      {/* Project header */}
                      <div className="mb-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="mb-2 text-lg leading-tight transition-colors duration-300 md:text-xl">
                            {project.name}
                          </h3>
                          <ExternalLink
                            size={14}
                            className="mt-1 shrink-0 opacity-0 transition-all duration-300 group-hover:opacity-100"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="line-clamp-2 leading-snug">
                          {project.description ?? PORTFOLIO_PAGE.PROJECT_NO_DESCRIPTION}
                        </p>
                      </div>

                      {/* Glowing separator */}
                      <div
                        className="mt-auto h-px transition-colors duration-300"
                        aria-hidden="true"
                      />

                      {/* Project footer - language + stats */}
                      <div className="flex items-center gap-4 pt-3 text-xs">
                        {project.language && (
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-3 w-3 rounded-full transition-transform duration-300 motion-safe:group-hover:scale-125"
                              style={{
                                backgroundColor: languageColor,
                              }}
                              aria-hidden="true"
                            />
                            <span className="font-medium">{project.language}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Star
                            size={14}
                            className="transition-transform duration-300 motion-safe:group-hover:scale-110"
                          />
                          <span className="font-medium">{project.stargazers_count}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <GitFork
                            size={14}
                            className="transition-transform duration-300 motion-safe:group-hover:scale-110"
                          />
                          <span className="font-medium">{project.forks_count}</span>
                        </div>
                      </div>
                    </Card>
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="border-2 p-12 text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center border-4">
                <span className="text-3xl">🔧</span>
              </div>
              <h3 className="mb-2 text-2xl">{PORTFOLIO_PAGE.EMPTY_STATE_HEADING}</h3>
              <p className="text-lg">{PORTFOLIO_PAGE.EMPTY_STATE_MESSAGE}</p>
            </div>
          )}

          {/* View More Link */}
          <div className="mt-12 flex justify-center">
            <a
              href={EXTERNAL_URLS.GITHUB_PROFILE}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 px-8 py-4 text-lg font-semibold transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <span>{PORTFOLIO_PAGE.VIEW_ALL_BUTTON}</span>
              <ExternalLink className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
            </a>
          </div>
        </BorderedSection>
      </main>
    </PageTransition>
  );
}
