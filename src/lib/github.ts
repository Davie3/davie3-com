import { cacheLife, cacheTag } from 'next/cache';

import { EXTERNAL_API } from '@/constants/config/external-api-config';
import { GITHUB_CONFIG } from '@/constants/config/github-config';
import { getGitHubEnv } from '@/env';
import { GITHUB_PORTFOLIO_RESPONSE_SCHEMA } from '@/types/api-types';

import type { GitHubRepo } from '@/types/api-types';

const PORTFOLIO_QUERY = `
  query PortfolioRepos($login: String!, $limit: Int!) {
    user(login: $login) {
      pinnedItems(first: $limit, types: [REPOSITORY]) {
        nodes {
          ...RepoFields
        }
      }
      repositories(
        first: $limit
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          ...RepoFields
        }
      }
    }
  }

  fragment RepoFields on Repository {
    name
    description
    url
    stargazerCount
    forkCount
    primaryLanguage {
      name
      color
    }
  }
`;

/**
 * The repos pinned on the GitHub profile, in pin order. If nothing is pinned,
 * the most recently pushed public non-fork repos instead.
 *
 * Cached for hours. A failed fetch throws instead of caching an empty list:
 * on Vercel that fails the build (the live deployment stays up); at runtime a
 * failed revalidation keeps the last good page, as with ISR, and
 * `portfolio/error.tsx` is the fallback. Locally, without `GITHUB_TOKEN`, it
 * returns an empty list and the page shows its empty state.
 */
export async function getPortfolioRepos(): Promise<GitHubRepo[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(GITHUB_CONFIG.CACHE_TAG);

  const { GITHUB_TOKEN, VERCEL } = getGitHubEnv();
  if (!GITHUB_TOKEN) {
    if (VERCEL) {
      throw new Error('GITHUB_TOKEN is not set; refusing to build an empty portfolio.');
    }
    return [];
  }

  const response = await fetch(EXTERNAL_API.GITHUB.GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: PORTFOLIO_QUERY,
      variables: { login: GITHUB_CONFIG.LOGIN, limit: GITHUB_CONFIG.REPO_LIMIT },
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed: ${response.status.toString()}`);
  }

  const body: unknown = await response.json();
  const { pinnedItems, repositories } = GITHUB_PORTFOLIO_RESPONSE_SCHEMA.parse(body).data.user;

  return pinnedItems.nodes.length > 0 ? pinnedItems.nodes : repositories.nodes;
}
