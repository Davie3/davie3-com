import { z } from 'zod';

/**
 * Zod schema for validating GitHub repository API responses.
 */
export const GITHUB_REPO_SCHEMA = z.array(
  z.object({
    name: z.string(),
    description: z.string().nullable(),
    html_url: z.url(),
    language: z.string().nullable(),
    stargazers_count: z.number(),
    forks_count: z.number(),
    size: z.number(),
  }),
);

/**
 * Zod schema for the GitHub repository search response.
 */
export const GITHUB_REPO_SEARCH_SCHEMA = z.object({
  items: GITHUB_REPO_SCHEMA,
});

/**
 * API-related type definitions.
 */
export type GitHubRepo = z.infer<typeof GITHUB_REPO_SCHEMA>[number];
