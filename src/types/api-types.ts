import { z } from 'zod';

/**
 * One repository from the GitHub GraphQL API (`RepoFields` in `src/lib/github.ts`).
 */
const GITHUB_REPO_SCHEMA = z.object({
  name: z.string(),
  description: z.string().nullable(),
  url: z.url(),
  stargazerCount: z.number(),
  forkCount: z.number(),
  primaryLanguage: z
    .object({
      name: z.string(),
      color: z.string().nullable(),
    })
    .nullable(),
});

/**
 * Response of the portfolio query: pinned repos, plus the most recently
 * pushed ones as a fallback when nothing is pinned.
 */
export const GITHUB_PORTFOLIO_RESPONSE_SCHEMA = z.object({
  data: z.object({
    user: z.object({
      pinnedItems: z.object({ nodes: z.array(GITHUB_REPO_SCHEMA) }),
      repositories: z.object({ nodes: z.array(GITHUB_REPO_SCHEMA) }),
    }),
  }),
});

/**
 * API-related type definitions.
 */
export type GitHubRepo = z.infer<typeof GITHUB_REPO_SCHEMA>;
