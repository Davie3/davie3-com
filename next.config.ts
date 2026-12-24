import type { NextConfig } from 'next';
import { URL_MAPPINGS } from './src/constants/config/redirect-config';

const isDev = process.env.NODE_ENV === 'development';

// Vercel's toolbar (comments, Live) runs only on preview deployments.
const isPreview = process.env.VERCEL_ENV === 'preview';

const previewOnly = (sources: string): string => (isPreview ? sources : '');

const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ''}
        static.cloudflareinsights.com challenges.cloudflare.com *.cloudflare.com
        ${previewOnly('https://vercel.live *.vercel.app')}
        https://www.davie3.com/cdn-cgi/ https://davie3.com/cdn-cgi/
        'wasm-unsafe-eval';
    style-src 'self' 'unsafe-inline'
        ${previewOnly('https://vercel.live')};
    img-src 'self' blob: data:
        ${previewOnly('https://vercel.live https://vercel.com')};
    font-src 'self'
        ${previewOnly('https://vercel.live https://assets.vercel.com')};
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    frame-src 'self'
        challenges.cloudflare.com *.cloudflare.com
        ${previewOnly('https://vercel.live')};
    connect-src 'self'
        cloudflareinsights.com challenges.cloudflare.com *.cloudflare.com
        ${previewOnly('https://vercel.live *.vercel.app wss://ws-us3.pusher.com')};
    worker-src 'self' blob:;
    upgrade-insecure-requests;
`;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader
              .replace(/\s{2,}/g, ' ')
              .replace(/\s+;/g, ';')
              .trim(),
          },
        ],
      },
    ];
  },

  async redirects() {
    return URL_MAPPINGS.map((mapping) => ({
      source: mapping.source,
      destination: mapping.destination,
      permanent: mapping.permanent,
    }));
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  turbopack: {
    root: process.cwd(),
  },
  // Don't let `next dev` write AGENTS.md; CLAUDE.md carries the same guidance.
  // Both are needed: upgrade reminders are a separate managed block (16.5+).
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
