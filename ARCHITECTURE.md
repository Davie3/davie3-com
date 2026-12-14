# Architecture

How davie3.com is built. For agent working rules, see [CLAUDE.md](./CLAUDE.md).

## Stack

| Area      | Choice                                                                |
| --------- | --------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19                                     |
| Language  | TypeScript 6, strict                                                  |
| Styling   | Tailwind CSS 4 (`@tailwindcss/postcss`), CSS variables, `motion`      |
| Forms     | react-hook-form + Zod, Cloudflare Turnstile, SendGrid                 |
| Testing   | Vitest (node environment, `src/**/*.test.ts`)                         |
| Hosting   | Vercel, with Cloudflare in front (DNS, CDN, Web Analytics, Turnstile) |
| Analytics | Cloudflare Web Analytics, Vercel Analytics, Vercel Speed Insights     |
| Toolchain | Node 24 and npm 12, pinned in `.mise.toml`, `.nvmrc` and `engines`    |

## Directory layout

```text
src/
├── app/
│   ├── page.tsx, about/, portfolio/, contact/, privacy/   Pages
│   ├── api/contact/route.ts                               Contact form endpoint
│   ├── llms-full.txt/route.ts                             Static LLM-readable site dump
│   ├── robots.ts, sitemap.ts                              From seo-automation-config.ts
│   ├── not-found.tsx, layout.tsx, globals.css
├── components/
│   ├── analytics/   Cloudflare + Vercel beacons, AnalyticsProvider
│   ├── forms/       contact-form.tsx
│   ├── layout/      Header, footer, nav, sidebars
│   ├── seo/         JSON-LD (structured-data.tsx)
│   └── ui/          Hand-built primitives (button, card, input, alert, …)
├── constants/
│   ├── config/      *-config.ts: SEO, nav, redirects, animation, email, APIs
│   ├── pages/       *-page.ts: page copy
│   └── shared.ts, urls.ts, site-metadata.ts, ui-components.ts
├── hooks/           use-focus-trap, use-lock-body (mobile nav)
├── lib/
│   ├── fonts.ts     next/font: DM Serif Display, IBM Plex Sans, Bebas Neue
│   └── utils/       sanitize, email-template, date, class (cn), canvas/particles
├── templates/email/ contact-form.html
├── types/           *-types.ts: Zod schemas and inferred types
└── env.ts           Environment validation
public/              icons/, images/, llms.txt
```

## Rendering

- Pages are server components. Client components (`'use client'`) are the interactive leaves: layout chrome (sidebars, nav links, footer, mobile nav), form controls, error pages, the animated background and analytics.
- `app-header.tsx` stays a server component and loads the mobile nav with `next/dynamic` (`ssr: false`).
- `ClientLayout` wraps page content in Motion's `AnimatePresence` for page transitions.
- The root layout adds JSON-LD, a skip link and [speculation rules](https://developer.mozilla.org/docs/Web/API/Speculation_Rules_API) that prerender `/about` and `/portfolio` and prefetch `/contact` and `/privacy`.

### Data fetching

The portfolio page fetches the GitHub repos API on the server with `next: { revalidate: 3600, tags: ['github-repos'] }` (interval from `github-config.ts`), validates the response with `GITHUB_REPO_SCHEMA`, and returns an empty list on failure. `portfolio/error.tsx` and `loading.tsx` cover the route.

`llms-full.txt` is `force-static` with hourly revalidation and is assembled from the same page constants as the site, so it never drifts from the pages.

## Environment

`src/env.ts` validates variables with Zod:

- **Client** (`NEXT_PUBLIC_*`): validated at build time on the server; a missing `NEXT_PUBLIC_TURNSTILE_SITE_KEY` fails the build. Exposed as the `env` object.
- **Server**: `getServerEnv()` parses `TURNSTILE_SECRET_KEY` and the `SENDGRID_*` variables on each call and throws in the browser.
- **Analytics**: `NEXT_PUBLIC_ENABLE_ANALYTICS` overrides the default, which is on for Vercel production and preview and off locally.

`.env.example` lists every variable.

## Contact form

1. `contact-form.tsx` validates with react-hook-form and the shared `CONTACT_FORM_FIELDS` schema from `form-types.ts`, then posts the fields and a Turnstile token to `/api/contact`.
2. The route re-validates with the same schema plus `token`, then verifies the token with Cloudflare's siteverify endpoint.
3. `sanitizeToPlainText()` (sanitize-html, all tags removed, entities decoded) cleans every field. This plain text is used for the subject, reply-to and text body.
4. `escapeHtml()` is applied only where values are interpolated into `templates/email/contact-form.html`.
5. SendGrid sends the email. Errors return a generic message from `api-error-messages.ts`.

API functions have a 10s `maxDuration` (`vercel.json`).

## Security

- **CSP** (`next.config.ts`, every route): allowlists Cloudflare (Insights, Turnstile, `/cdn-cgi/`) and Vercel (Live, Analytics) hosts. Not nonce-based: `script-src` allows `'unsafe-inline'` and `'unsafe-eval'`; `style-src` allows `'unsafe-inline'`. Add any new third-party host here.
- **Headers** (`vercel.json`): HSTS (preload), `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, and `no-store` on `/api/*`. Immutable caching on `/images`, `/icons` and `/_next/static`.
- **Input**: Zod at the boundary, Turnstile against bots, sanitization as above.
- **Redirects**: defined in `constants/config/redirect-config.ts` and applied by `next.config.ts`.

## Styling

- Theme "Midnight Industrial": colors are CSS variables in `:root` in `globals.css` (`--color-navy*`, `--color-electric-cyan`, `--color-safety-orange`, `--color-cream`, `--color-silver`, plus semantic aliases). A `prefers-contrast: high` block brightens them.
- Shared classes (`.glass`, `.section-label`, keyframes and `animate-*` helpers) live in `globals.css`.
- There is no custom Tailwind theme (no `tailwind.config.ts`, no `@theme`), so the palette has no named utilities: `text-electric-cyan` and similar generate no CSS. Use the variables directly (`text-(--color-electric-cyan)`, or in `globals.css`) or add a `@theme` block. A JS config was ignored from July 2025 to December 2026, because Tailwind 4 never loads one without `@config`. Its unused class names were removed with no visual change.
- `cn()` merges classes (clsx + tailwind-merge). Prettier sorts Tailwind classes.
- Motion (`motion/react`) is used in the sidebars, `ClientLayout`, `PageWrapper` and the contact form; shared variants and delays are in `animation-config.ts`. Animations respect `prefers-reduced-motion`.
- `AnimatedBackground` is a canvas starfield: pre-rendered star sprites, viewport culling, `requestAnimationFrame`, parallax layers.
- Images use `next/image`, served as AVIF or WebP.

## UI components

There is no component library. The primitives in `components/ui/` are small, accessible and themed. Two icon sets are used on purpose: `lucide-react` for UI glyphs and `react-icons` for brand logos (only in `src/utils/social-icons.tsx`). If complex primitives are needed (dialog, select, tabs, popover), adopt shadcn/ui at that point.

## Code standards

Enforced by ESLint (`typescript-eslint` strictTypeChecked + stylisticTypeChecked, Next, React Hooks, jsx-a11y, import-x, better-tailwindcss) and Prettier (100 cols, single quotes, Tailwind/packagejson/sh plugins):

- Tailwind classes: `better-tailwindcss` correctness rules fail on unknown, conflicting or runtime-built classes, reading the theme from `globals.css`. Plain classes defined in `globals.css` are allowed automatically (`eslint.config.mjs` reads their names from the file).

- `type` over `interface`, `import type`, no `any`, no non-null assertions.
- Import groups: external → `@/` internal → relative → types, alphabetized, with blank lines between groups.
- File suffixes: `*-config.ts`, `*-page.ts`, `*-types.ts`; kebab-case filenames; `UPPER_SNAKE_CASE` constants.
- Functions with several parameters take one object parameter and return one object (RO-RO).

## Dependencies and CI

- Direct dependencies are pinned exactly. Renovate updates them after a 7-day `minimumReleaseAge` (npm enforces the same through `min-release-age` in `.npmrc`). It runs `npm run fix` on each branch, automerges minor and patch updates once the Vercel check passes, and leaves majors for review.
- Vercel runs `npm run build` (tests → lint → type-check → `next build`) on every push. There is no separate CI workflow.
- Husky pre-commit hook: `npm run type-check`, then lint-staged (Prettier + `eslint --fix` on staged files).
