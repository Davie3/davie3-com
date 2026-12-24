'use client';

import { Turnstile as ReactTurnstile } from '@marsidev/react-turnstile';

import type { TurnstileInstance, TurnstileProps } from '@marsidev/react-turnstile';
import type { JSX, Ref } from 'react';

// Inlined by Next at build time; `src/env.ts` validates it during the build.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';

type Props = Omit<TurnstileProps, 'siteKey'> & {
  siteKey?: string;
  ref?: Ref<TurnstileInstance | undefined>;
};

/**
 * Cloudflare Turnstile widget. Inside a `<form>` it adds a hidden
 * `cf-turnstile-response` input holding the token.
 */
export function Turnstile({ siteKey = SITE_KEY, ref, ...props }: Props): JSX.Element {
  return <ReactTurnstile ref={ref} siteKey={siteKey} {...props} />;
}
