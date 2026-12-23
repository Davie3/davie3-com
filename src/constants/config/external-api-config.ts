export const EXTERNAL_API = {
  GITHUB: {
    GRAPHQL_ENDPOINT: 'https://api.github.com/graphql',
  },
} as const;

export const CLOUDFLARE_API = {
  TURNSTILE_VERIFY_ENDPOINT: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
} as const;
