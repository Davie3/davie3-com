import { describe, expect, it } from 'vitest';

import { PAGE_METADATA, SITE_METADATA, pageMetadata } from './site-metadata';

describe('pageMetadata', () => {
  const metadata = pageMetadata({
    path: '/about',
    title: 'About',
    description: 'About me',
  });

  it('points the canonical URL and og:url at the page, not the home page', () => {
    expect(metadata.alternates?.canonical).toBe('/about');
    expect(metadata.openGraph?.url).toBe('/about');
  });

  it('keeps the shared OpenGraph and Twitter fields (Next merges shallowly)', () => {
    expect(metadata.openGraph).toHaveProperty('siteName');
    expect(metadata.openGraph).toHaveProperty('type', 'website');
    expect(metadata.openGraph?.images).toBeDefined();
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('adds the name once to the share titles', () => {
    expect(metadata.openGraph?.title).toBe('About | David Griffin');
    expect(metadata.twitter?.title).toBe('About | David Griffin');
  });
});

describe('PAGE_METADATA', () => {
  it.each(Object.entries(PAGE_METADATA))(
    "%s title doesn't repeat the name the root template adds",
    (_page, metadata) => {
      expect(typeof metadata.title).toBe('string');
      expect(metadata.title).not.toContain('David Griffin');
    },
  );

  it('keeps the home page canonical on the site root', () => {
    expect(SITE_METADATA.alternates?.canonical).toBe('https://davie3.com');
  });
});
