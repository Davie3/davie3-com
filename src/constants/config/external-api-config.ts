export const EXTERNAL_API = {
  GITHUB: {
    // Search, not /users/:user/repos: without a token, search allows 10 requests
    // a minute (resetting each minute), the core API 60 an hour per IP.
    USER_REPOS_ENDPOINT: 'https://api.github.com/search/repositories?q=user:davie3+fork:false',
  },
} as const;

export const CLOUDFLARE_API = {
  TURNSTILE_ORIGIN: 'https://challenges.cloudflare.com',
  TURNSTILE_VERIFY_ENDPOINT: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
} as const;
