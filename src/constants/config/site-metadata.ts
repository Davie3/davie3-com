import { COMBINED_KEYWORDS } from '@/constants/config/seo-config';
import { CONTACT_CONTENT } from '@/constants/pages/contact-page';
import { PORTFOLIO_CONTENT } from '@/constants/pages/portfolio-page';
import { PERSONAL_INFO, PAGE_DESCRIPTIONS, PROFESSIONAL_TITLES } from '@/constants/shared';
import { EXTERNAL_URLS, INTERNAL_ROUTES } from '@/constants/urls';

import type { Metadata, Route } from 'next';

/**
 * Site and page metadata (titles, descriptions, canonical URLs, OpenGraph,
 * Twitter). Descriptions use the SEO-focused strings in PAGE_DESCRIPTIONS;
 * page body copy uses the content-only keys (ABOUT_*, PORTFOLIO_*, ...).
 */

const SITE_TITLE = `${PERSONAL_INFO.FULL_NAME} - ${PROFESSIONAL_TITLES.CURRENT}`;

const OG_IMAGE_ALT = SITE_TITLE;

/** OpenGraph fields every page shares; pages add their own title, description and URL. */
const SHARED_OPEN_GRAPH = {
  siteName: `${PERSONAL_INFO.FULL_NAME} - ${PERSONAL_INFO.NICKNAME}`,
  images: [{ url: EXTERNAL_URLS.OG_IMAGE, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  locale: 'en_US',
  type: 'website',
} satisfies Metadata['openGraph'];

/** Twitter fields every page shares. */
const SHARED_TWITTER = {
  card: 'summary_large_image',
  creator: PERSONAL_INFO.TWITTER_HANDLE,
  site: PERSONAL_INFO.TWITTER_HANDLE,
  images: { url: EXTERNAL_URLS.OG_IMAGE, alt: OG_IMAGE_ALT },
} satisfies Metadata['twitter'];

export const SITE_METADATA: Metadata = {
  title: {
    default: SITE_TITLE,
    template: `%s | ${PERSONAL_INFO.FULL_NAME}`,
  },
  description: PAGE_DESCRIPTIONS.SEO_DESCRIPTION,
  keywords: [...COMBINED_KEYWORDS.HOME],
  authors: [{ name: PERSONAL_INFO.FULL_NAME }],
  creator: PERSONAL_INFO.FULL_NAME,
  publisher: PERSONAL_INFO.FULL_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(EXTERNAL_URLS.MAIN),
  alternates: {
    canonical: EXTERNAL_URLS.MAIN,
  },
  openGraph: {
    ...SHARED_OPEN_GRAPH,
    title: SITE_TITLE,
    description: PAGE_DESCRIPTIONS.OPENGRAPH_DESCRIPTION,
    url: EXTERNAL_URLS.MAIN,
  },
  twitter: {
    ...SHARED_TWITTER,
    title: SITE_TITLE,
    description: PAGE_DESCRIPTIONS.OPENGRAPH_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: '-jmlJXBZ10A9sHmUiN_SW_Ae2krsJdfzwhw25nRityk',
    other: {
      'msvalidate.01': '36A7682CD26F879CA3BEC75EDA79B8D2',
      'dailymotion-domain-verification': 'dmx2g5c3lage9isw5',
    },
  },
  icons: [
    {
      rel: 'icon',
      url: '/icons/favicon.ico',
      sizes: 'any',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      url: '/icons/favicon-16x16.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      url: '/icons/favicon-32x32.png',
    },
    {
      rel: 'apple-touch-icon',
      url: '/icons/apple-touch-icon.png',
    },
  ],
} as const;

/**
 * Metadata for one page. Next merges metadata shallowly, so a page that only
 * set `title` would inherit the home page's canonical URL and OpenGraph tags;
 * this sets all of them for the page's own path.
 *
 * `title` is the page part only: the root template appends `| David Griffin`.
 */
export function pageMetadata({
  path,
  title,
  description,
  keywords,
}: {
  path: Route;
  title: string;
  description: string;
  keywords?: readonly string[];
}): Metadata {
  const fullTitle = `${title} | ${PERSONAL_INFO.FULL_NAME}`;

  return {
    title,
    description,
    ...(keywords && { keywords: [...keywords] }),
    alternates: { canonical: path },
    openGraph: { ...SHARED_OPEN_GRAPH, title: fullTitle, description, url: path },
    twitter: { ...SHARED_TWITTER, title: fullTitle, description },
  };
}

export const PAGE_METADATA = {
  ABOUT: pageMetadata({
    path: INTERNAL_ROUTES.ABOUT,
    title: `About - ${PROFESSIONAL_TITLES.CURRENT}`,
    description: PAGE_DESCRIPTIONS.ABOUT_PAGE_INTRO,
    keywords: COMBINED_KEYWORDS.ABOUT,
  }),
  CONTACT: pageMetadata({
    path: INTERNAL_ROUTES.CONTACT,
    title: 'Contact - Get In Touch',
    description: CONTACT_CONTENT.PAGE_INTRO,
    keywords: COMBINED_KEYWORDS.CONTACT,
  }),
  PORTFOLIO: pageMetadata({
    path: INTERNAL_ROUTES.PORTFOLIO,
    title: 'Portfolio - Software Projects & GitHub',
    description: PORTFOLIO_CONTENT.PAGE_INTRO,
    keywords: COMBINED_KEYWORDS.PORTFOLIO,
  }),
  PRIVACY: pageMetadata({
    path: INTERNAL_ROUTES.PRIVACY,
    title: 'Privacy Policy',
    description:
      'Privacy policy for davie3.com - Learn how I collect, use, and protect your personal information.',
  }),
} as const;

/**
 * Page modification dates for the sitemap and the privacy page.
 */
export const PAGE_LAST_MODIFIED = {
  HOME: '2025-12-25',
  ABOUT: '2025-12-25',
  PORTFOLIO: '2025-12-25',
  PRIVACY: '2025-12-25',
  CONTACT: '2025-12-25',
} as const;
