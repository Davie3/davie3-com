import { cacheLife, cacheTag } from 'next/cache';

import { EXTERNAL_API } from '@/constants/config/external-api-config';
import { GITHUB_CONFIG } from '@/constants/config/github-config';
import { GITHUB_REPO_SEARCH_SCHEMA } from '@/types/api-types';

import type { GitHubRepo } from '@/types/api-types';

/**
 * Public non-fork repos, largest first, from the search API. Unauthenticated,
 * so GitHub's per-IP rate limit applies; any failure returns an empty list.
 */
async function fetchPublicRepos(): Promise<GitHubRepo[]> {
  try {
    const response = await fetch(EXTERNAL_API.GITHUB.USER_REPOS_ENDPOINT, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (!response.ok) {
      console.warn(`GitHub repos request failed: ${response.status.toString()}`);
      return [];
    }

    const data: unknown = await response.json();
    const result = GITHUB_REPO_SEARCH_SCHEMA.safeParse(data);
    if (!result.success) {
      console.warn('GitHub repos response failed validation:', result.error);
      return [];
    }

    return result.data.items.sort((a, b) => b.size - a.size);
  } catch (error) {
    console.warn('Error fetching GitHub repos:', error);
    return [];
  }
}

/**
 * The portfolio's repos, cached for hours. If GitHub fails, the page shows
 * its empty state, and the empty result is cached for minutes only, so the
 * next request soon retries.
 */
export async function getPortfolioRepos(): Promise<GitHubRepo[]> {
  'use cache';
  cacheTag(GITHUB_CONFIG.CACHE_TAG);

  const repos = await fetchPublicRepos();
  if (repos.length > 0) {
    cacheLife('hours');
  } else {
    cacheLife('minutes');
  }
  return repos;
}
