# Architecture

How davie3.com is built. For agent working rules, see [CLAUDE.md](./CLAUDE.md).

## Stack

| Area      | Choice                                                                   |
| --------- | ------------------------------------------------------------------------ |
| Framework | Next.js 16 (App Router, Cache Components), React 19 + React Compiler     |
| Language  | TypeScript 6, strict; typed routes                                       |
| Styling   | Tailwind CSS 4 (`@tailwindcss/postcss`), CSS variables, view transitions |
| Forms     | Server action + `useActionState`, Zod, Cloudflare Turnstile, SendGrid    |
| Testing   | Vitest (node environment, `src/**/*.test.ts`)                            |
| Hosting   | Vercel, with Cloudflare in front (DNS, CDN, Web Analytics, Turnstile)    |
| Analytics | Cloudflare Web Analytics, Vercel Analytics, Vercel Speed Insights        |
| Toolchain | Node 24 and npm 12, pinned in `.mise.toml`, `.nvmrc` and `engines`       |

## Directory layout

```text
src/
├── app/
│   ├── page.tsx, about/, portfolio/, contact/, privacy/   Pages
│   ├── contact/actions.ts                                 Contact form server action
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
│   └── shared.ts, urls.ts, ui-components.ts
├── hooks/           use-focus-trap, use-lock-body (mobile nav)
├── lib/
│   ├── fonts.ts     next/font: IBM Plex Sans, Bebas Neue
│   ├── github.ts    Portfolio repos (GitHub REST, 'use cache')
│   └── utils/       sanitize, email-template, form-data, json-ld, date, class (cn), canvas/particles
├── templates/email/ contact-form.ts (HTML email body as a string)
├── types/           *-types.ts: Zod schemas and inferred types
└── env.ts           Environment validation (server only)
public/              icons/, images/, llms.txt
```

## Rendering

- [Cache Components](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents) is on (with Partial Prefetching), and every route prerenders as static. Pages revalidate daily, because the footer's copyright year is a `'use cache'` component with `cacheLife('days')`; `/portfolio` revalidates hourly.
- Everything is a server component except the interactive leaves: the starfield canvas, the mobile nav, the active nav-link marker, the contact form (with Turnstile), the 404 page's back button, the portfolio error boundary and Vercel Analytics. The layout chrome (header, sidebars, footer) and the UI primitives render on the server.
- The React Compiler (`reactCompiler: true`) memoizes client components, so new code doesn't need `useMemo`/`useCallback` (the mobile nav still has two from before).
- Page transitions use React's `<ViewTransition>`: each page wraps its `<main>` in `PageTransition`, and `globals.css` animates the `page-exit`/`page-enter` classes. The fixed header and sidebars have their own view-transition names and stay on top without animating; the root snapshot (footer, starfield) swaps without animating. Browser back/forward don't animate (React skips them on `popstate`).
- With Cache Components, Next keeps recently visited pages mounted but hidden (React `<Activity>`), so client state like a half-typed message survives back-and-forth navigation.
- The root layout adds JSON-LD, a skip link (to `#main-content`, the wrapper around each page) and [speculation rules](https://developer.mozilla.org/docs/Web/API/Speculation_Rules_API) that prerender `/about` and `/portfolio` and prefetch `/contact` and `/privacy`.

### Metadata and SEO

- `constants/config/site-metadata.ts` holds `SITE_METADATA` (root layout), `PAGE_METADATA` and `PAGE_LAST_MODIFIED` (sitemap, privacy page). Each page's entry comes from `pageMetadata({ path, title, description })`, which sets the title, the canonical URL and the OpenGraph/Twitter URL and title for that path, keeping the shared image and site name. Next merges metadata shallowly, so without it every page inherited the home page's canonical URL and share tags.
- Page titles are the page part only (`About - System Development Engineer`); the root template appends `| David Griffin`.
- JSON-LD (`components/seo/structured-data.tsx`) is serialized with `serializeJsonLd()`, which escapes `<` so a repo description can't close the `<script>`.
- The Turnstile `preconnect`/`dns-prefetch` hints are `<link>` elements in `contact/page.tsx`, which React hoists into `<head>`. (`ReactDOM.preconnect()` only sends them in the RSC payload, so they'd be missing from the prerendered HTML.)

### Data fetching

`getPortfolioRepos()` (`src/lib/github.ts`) fetches the public non-fork repos from GitHub's search API (no token), validates them with `GITHUB_REPO_SEARCH_SCHEMA` and sorts by size. It's a `'use cache'` function with the tag `github-repos`. Language dot colors come from `LANGUAGE_COLORS` in the portfolio page.

Without a token, search allows 10 requests a minute per IP (the core repos API only 60 an hour), shared with everything else on that IP, so a fetch can fail. Any failure returns an empty list, and the page shows its empty state. A good result is cached with `cacheLife('hours')`, an empty one with `cacheLife('minutes')`, so a failure is retried soon. `portfolio/error.tsx` covers anything else.

`llms-full.txt` is built only from the same page constants as the site, so it prerenders at build time and never drifts from the pages.

## Environment

`src/env.ts` validates variables with Zod. It starts with `import 'server-only'`, so importing it from a client component fails the build and Zod never ships to the browser.

- **Public** (`NEXT_PUBLIC_*`): validated when the module loads, which the root layout does during the build; a missing `NEXT_PUBLIC_TURNSTILE_SITE_KEY` fails the build. Client components read `process.env.NEXT_PUBLIC_*` directly, which Next inlines.
- **Server**: `getServerEnv()` parses `TURNSTILE_SECRET_KEY` and the `SENDGRID_*` variables on each call.
- **Analytics**: `shouldEnableAnalytics` follows `NEXT_PUBLIC_ENABLE_ANALYTICS` if it's set; otherwise analytics is on for Vercel production and preview and off locally.

`.env.example` lists every variable.

## Contact form

1. `contact-form.tsx` is a plain `<form action>` bound to the `sendContactMessage` server action through `useActionState`. The browser checks the HTML constraints (`required`, `type="email"`, lengths from `CONTACT_FORM_CONSTRAINTS`). The Turnstile widget adds a hidden `cf-turnstile-response` field to the form.
2. The action (`app/contact/actions.ts`) reads the fields with `readContactFormValues()` (`lib/utils/form-data-utils.ts`), which turns the CRLF line breaks of multipart form data back into `\n` so lengths match the browser's count. It validates with `CONTACT_FORM_SCHEMA` from `form-types.ts` (including the email match) and returns the field errors; the form focuses the first invalid field. Failed submissions echo the values back, because React resets the form after every action, and the fields are disabled while a submission is pending.
3. It verifies the token with Cloudflare's siteverify, passing the visitor's IP from `CF-Connecting-IP` as `remoteip`. Tokens are single-use, so the form resets the widget after a captcha or send failure (validation failures never reach siteverify).
4. `sanitizeToPlainText()` (sanitize-html, all tags removed, entities decoded) cleans every field. This plain text is used for the subject, reply-to and text body.
5. `escapeHtml()` is applied only where values are interpolated into the template (`templates/email/contact-form.ts`, bundled rather than read from disk).
6. SendGrid sends the email. Any failure returns `{ status: 'error' }` and the form shows a generic message. If the request itself fails (a 429 from the rate limit, a timeout, offline), the action call throws on the client; the form catches it and shows the same error with the values kept, instead of an error page.

`contact/page.tsx` sets `maxDuration = 10`, which caps the action. Server actions POST to the page's own path (`/contact`), so Cloudflare's rate-limiting rule has to match that path.

## Security

- **CSP** (`next.config.ts`, every route): allowlists Cloudflare (Insights, Turnstile, `/cdn-cgi/`). Vercel's toolbar hosts (`vercel.live`, `*.vercel.app`, Pusher) are added only on preview deployments (`VERCEL_ENV=preview`), and `'unsafe-eval'` only in `next dev`. Not nonce-based (nonces would make every page dynamic): `script-src` and `style-src` allow `'unsafe-inline'`. Add any new third-party host here.
- **Headers** (`vercel.json`): HSTS (preload), `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy. Immutable caching on `/images`, `/icons` and `/_next/static`.
- **Input**: Zod at the boundary, Turnstile against bots, sanitization as above.
- **Redirects**: defined in `constants/config/redirect-config.ts` and applied by `next.config.ts`.

## Styling

- Theme "Midnight Industrial": the palette (`navy`, `electric-cyan`, `safety-orange`, `cream`, `silver`) is a Tailwind `@theme static` block in `globals.css`, so it works as utilities (`text-electric-cyan`, `from-safety-orange/20`) and as `var(--color-*)`; `static` emits every variable even if no utility uses it. Semantic aliases (`--color-foreground`, `--color-accent`, `--color-accent-warm`) are plain `:root` variables. A `prefers-contrast: high` block brightens the palette.
- Fonts: next/font sets `--font-ibm-plex-sans` and `--font-bebas-neue` on `<html>`; `@theme inline` maps them to `font-sans` (the body font) and `font-accent` (`.section-label`).
- Cascade layers: element defaults are in `@layer base`, named classes (`.glass`, `.section-label`, mobile menu, entrances) in `@layer components`, and `flex-center`/`transition-*-standard` are `@utility`. Tailwind utilities therefore override all of them. (Until December 2026 these rules were unlayered and silently beat utilities, e.g. `bg-black text-white` on `<body>`.)
- History: a JS `tailwind.config.ts` was ignored from July 2025 to December 2026, because Tailwind 4 never loads one without `@config`, and its class names generated no CSS. The ones that hid content (the 404 heading, the active nav dot, the sidebar lines) were restored with the `@theme` colors.
- `cn()` merges classes (clsx + tailwind-merge). Prettier sorts Tailwind classes, reading the theme from `globals.css` (`tailwindStylesheet`) and inside `cn()` calls (`tailwindFunctions`).
- Animations are CSS: keyframes and entrance classes (`sidebar-enter-*`, `footer-enter`, `animate-stagger-fade-in`) in `globals.css`, plus the view-transition rules for page changes. There's no animation library. All of it respects `prefers-reduced-motion` (delayed entrances show at once, page changes swap instantly).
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
