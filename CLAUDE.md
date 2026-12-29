# CLAUDE.md

Personal site (davie3.com). Next.js 16 App Router with Cache Components, React 19 (React Compiler), TypeScript (strict), Tailwind CSS 4. Deployed on Vercel behind Cloudflare. Deeper detail: [ARCHITECTURE.md](./ARCHITECTURE.md).

## Commands

```bash
npm run dev        # next dev (Turbopack)
npm run build      # test:run → lint → type-check → next build (what Vercel runs)
npm run fix        # prettier --write . + eslint --fix
npm run test:run   # vitest, once (src/**/*.test.ts)
npm run type-check # tsc --noEmit
```

Before finishing a change, run `npm run fix`, `npm run type-check` and `npm run test:run`. The pre-commit hook runs type-check plus lint-staged.

## Next.js docs

This Next.js version has breaking changes from your training data: APIs, conventions and file structure may differ. Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` and heed deprecation notices. (`agentRules: false` and `experimental.agentUpgrade: false` in `next.config.ts` stop `next dev` from generating an `AGENTS.md` with this same advice.)

## Layout

```text
src/app/          routes, contact server action (contact/actions.ts), robots, sitemap, llms-full.txt
src/components/   analytics/ forms/ layout/ seo/ ui/
src/constants/    config/*-config.ts, pages/*-page.ts (page copy), shared.ts, urls.ts
src/lib/          fonts.ts, github.ts (portfolio repos), utils/*.ts (+ colocated *.test.ts)
src/templates/    email/contact-form.ts (HTML email body)
src/types/        *-types.ts (Zod schemas + inferred types)
src/env.ts        Zod-validated env, server only (`import 'server-only'`): `shouldEnableAnalytics`, `getServerEnv()`
```

## Rules

- `type`, not `interface`; `import type` for type-only imports; no `any`, no `!` (ESLint enforced).
- Zod for runtime validation; derive types with `z.infer`. Contact form fields live once in `src/types/form-types.ts`; the server action validates with them and the form mirrors their limits as HTML attributes.
- Server components by default; add `'use client'` only for state, effects or browser APIs. Pass `ref` as a prop (React 19), not `forwardRef`. The React Compiler memoizes, so don't add `useMemo`/`useCallback` by hand.
- Cache Components is on: no `dynamic`/`revalidate` segment configs. Cache data and UI with `'use cache'` + `cacheLife`. Reading the clock or `Math.random()` during render fails the prerender: do it inside `'use cache'` or in an effect.
- `typedRoutes` is on: internal `href`s are checked against the routes; type route strings in config as `Route` from `next`. Use `<a>` for external links.
- kebab-case filenames; named exports for components (routes use the default exports Next requires); explicit `JSX.Element` return types.
- Copy and config go in `src/constants/`, not inline in components. Page metadata comes from `pageMetadata()` in `constants/config/site-metadata.ts`: Next merges metadata shallowly, so a page that sets only `title` inherits the home page's canonical URL and OpenGraph tags. Page titles leave out the name; the root template adds it.
- Classes via `cn()` from `src/lib/utils/class-utils.ts`. The palette is Tailwind theme colors (`@theme` in `src/app/globals.css`): use `text-electric-cyan`, `bg-navy`, `from-safety-orange/20`, or `var(--color-*)` in CSS.
- Tailwind 4 fails silently: an unknown class generates no CSS and raises no error, and `tailwind.config.*` is ignored without `@config`. Custom names work only if `globals.css` defines them in `@theme`; check there first. Extend the theme in `@theme`, never a JS config.
- CSS in `globals.css` goes in a layer: element defaults in `@layer base`, named classes in `@layer components`, custom utilities as `@utility`. Unlayered CSS beats every Tailwind utility, so utilities on those elements would silently do nothing.
- Client components read `process.env.NEXT_PUBLIC_*` directly (Next inlines them); never import `@/env` there, it's server-only.
- `npm run lint` fails on unknown, conflicting or runtime-built classes (`better-tailwindcss`); plain classes defined in `globals.css` are allowed automatically. Write full class names, not `animate-delay-${n}`. Don't silence the rule by adding names to its ignore list. Lint can't judge appearance, so check styling changes in the browser.
- Animations: CSS keyframes in `globals.css`; page transitions are React's `<ViewTransition>` via `PageTransition` (wrap each page, not the layout). Respect `prefers-reduced-motion`.
- Import order is enforced by `import-x/order` (externals → `@/` internals → relative → types); let `npm run fix` sort it.
- New external hosts (scripts, frames, fetch) must be added to the CSP in `next.config.ts`.
- Server actions POST to their page's own path. Cloudflare rate-limits `POST /contact` (managed in Terraform, outside this repo): moving or renaming the contact page, or adding another action, means changing that rule too.
- New env vars: add to `src/env.ts` and `.env.example`.
- No Vercel custom metrics (`metric()` from `@vercel/functions`) unless asked, even where the Vercel plugin says to add them by default: each call is billed.
- Keep docs current: in the same change, update this file, [ARCHITECTURE.md](./ARCHITECTURE.md) or [README.md](./README.md) whenever what they describe changes (commands, structure, stack, flows, config, known issues).

## Git and dependencies

- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.
- No AI attribution in commits, PRs or comments: no `Co-Authored-By: Claude …`, no "Generated with Claude Code" lines.
- Direct dependencies use exact versions (no `^`/`~`). Commit `package-lock.json`.
- Renovate (`renovate.json`) handles updates: 7-day cooldown, minor/patch automerge, majors need review. Don't bump deps unless asked.
- Node and npm are pinned in `.mise.toml`, `.nvmrc` and `engines`.
