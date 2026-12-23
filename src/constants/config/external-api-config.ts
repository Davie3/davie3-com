export const EXTERNAL_API = {
  GITHUB: {
    // Core repos API, not search: a higher unauthenticated rate limit
    USER_REPOS_ENDPOINT: 'https://api.github.com/users/Davie3/repos?type=owner&per_page=100',
  },
} as const;

export const CLOUDFLARE_API = {
  TURNSTILE_VERIFY_ENDPOINT: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
} as const;
