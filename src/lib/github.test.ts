import { cacheLife } from 'next/cache';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getPortfolioRepos } from './github';

// `'use cache'` is a no-op string outside Next; the cache functions are mocked.
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

function repo(name: string, size: number) {
  return {
    name,
    description: null,
    html_url: `https://github.com/Davie3/${name}`,
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    size,
  };
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.mocked(cacheLife).mockClear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getPortfolioRepos', () => {
  it('returns the repos largest first and caches them for hours', async () => {
    vi.mocked(fetch).mockResolvedValue(
      Response.json({ items: [repo('small', 1), repo('big', 9), repo('mid', 5)] }),
    );

    const repos = await getPortfolioRepos();

    expect(repos.map((r) => r.name)).toEqual(['big', 'mid', 'small']);
    expect(cacheLife).toHaveBeenCalledWith('hours');
  });

  it('returns an empty list, cached for minutes, when GitHub rate-limits', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('rate limited', { status: 403 }));

    await expect(getPortfolioRepos()).resolves.toEqual([]);
    expect(cacheLife).toHaveBeenCalledWith('minutes');
  });

  it('returns an empty list for a response that fails validation', async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ items: [{ name: 1 }] }));

    await expect(getPortfolioRepos()).resolves.toEqual([]);
  });

  it('returns an empty list when the request throws', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('fetch failed'));

    await expect(getPortfolioRepos()).resolves.toEqual([]);
  });
});
