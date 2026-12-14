# Davie3.com

Personal website for David Griffin (Davie3)

Visit [davie3.com](https://davie3.com)

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS 4, Motion
- **CDN/Security:** Cloudflare (CDN, Turnstile)
- **Deployment:** Vercel
- **Analytics:** Cloudflare Web Analytics, Vercel Analytics & Speed Insights

## Features

- Responsive "Midnight Industrial" design with a canvas starfield and page transitions
- Contact form with Cloudflare Turnstile protection and SendGrid delivery
- Portfolio with live GitHub repositories (revalidated hourly)
- Privacy policy
- SEO: metadata, JSON-LD, sitemap, robots, `llms.txt` and `llms-full.txt`
- Server components by default, with client components only where interaction needs them

## Development

Requires Node 24 and npm 12 (pinned in `.mise.toml`). Copy `.env.example` to `.env.local` and fill in the keys.

```bash
npm install
npm run dev   # Dev server
npm run fix   # Format + lint --fix
npm run test  # Vitest
npm run build # Tests → lint → type-check → production build
```

Dependencies are pinned exactly and updated by Renovate. See [ARCHITECTURE.md](./ARCHITECTURE.md) for how the site is built.

## Known Issues

- `tailwind.config.ts` isn't loaded: Tailwind 4 needs `@config` (or an `@theme` block) in `globals.css`. Until that's fixed, utilities for the custom colors (`text-electric-cyan`, `bg-navy`, …) generate no CSS.
- `eslint-plugin-tailwindcss` isn't used because it only supports Tailwind 3.

## License

All rights reserved. Copyright David Griffin.

This source code is published for educational reference and portfolio demonstration only. You may not copy, modify, distribute, or use this code in your own projects without explicit written permission.
