# CLAUDE.md

Personal site (davie3.com). Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS 4, Motion. Deployed on Vercel behind Cloudflare. Deeper detail: [ARCHITECTURE.md](./ARCHITECTURE.md).

## Commands

```bash
npm run dev        # next dev (webpack)
npm run build      # test:run → lint → type-check → next build (what Vercel runs)
npm run fix        # prettier --write . + eslint --fix
npm run test:run   # vitest, once (src/**/*.test.ts)
npm run type-check # tsc --noEmit
```

Before finishing a change, run `npm run fix`, `npm run type-check` and `npm run test:run`. The pre-commit hook runs type-check plus lint-staged.

## Next.js docs

Next.js changes faster than training data. Read the version-matched docs in `node_modules/next/dist/docs/` before writing Next.js-specific code.

## Layout

```text
src/app/          routes, API route (api/contact), robots, sitemap, llms-full.txt
src/components/   analytics/ forms/ layout/ seo/ ui/
src/constants/    config/*-config.ts, pages/*-page.ts (page copy), shared.ts, urls.ts
src/lib/          fonts.ts, utils/*.ts (+ colocated *.test.ts)
src/types/        *-types.ts (Zod schemas + inferred types)
src/env.ts        Zod-validated env: `env` (client) and `getServerEnv()` (server)
```

## Rules

- `type`, not `interface`; `import type` for type-only imports; no `any`, no `!` (ESLint enforced).
- Zod for runtime validation; derive types with `z.infer`. Contact form fields live once in `src/types/form-types.ts` and are shared by client and API.
- Server components by default; add `'use client'` only for state, effects or Motion.
- kebab-case filenames; named exports for components (routes use the default exports Next requires); explicit `JSX.Element` return types.
- Copy and config go in `src/constants/`, not inline in components.
- Classes via `cn()` from `src/lib/utils/class-utils.ts`. Colors are CSS variables in `src/app/globals.css`.
- Animations: CSS keyframes in `globals.css` or `motion/react`; respect `prefers-reduced-motion`.
- Import order is enforced by `import-x/order` (externals → `@/` internals → relative → types); let `npm run fix` sort it.
- New external hosts (scripts, frames, fetch) must be added to the CSP in `next.config.ts`.
- New env vars: add to `src/env.ts` and `.env.example`.
- Keep docs current: in the same change, update this file, [ARCHITECTURE.md](./ARCHITECTURE.md) or [README.md](./README.md) whenever what they describe changes (commands, structure, stack, flows, config, known issues).

## Git and dependencies

- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.
- No AI attribution in commits, PRs or comments: no `Co-Authored-By: Claude …`, no "Generated with Claude Code" lines.
- Direct dependencies use exact versions (no `^`/`~`). Commit `package-lock.json`.
- Renovate (`renovate.json`) handles updates: 7-day cooldown, minor/patch automerge, majors need review. Don't bump deps unless asked.
- Node and npm are pinned in `.mise.toml`, `.nvmrc` and `engines`.
