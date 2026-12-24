'use client';

import { Turnstile as ReactTurnstile } from '@marsidev/react-turnstile';

import { env } from '@/env';

import type { TurnstileInstance, TurnstileProps } from '@marsidev/react-turnstile';
import type { JSX, Ref } from 'react';

type Props = Omit<TurnstileProps, 'siteKey'> & {
  siteKey?: string;
  ref?: Ref<TurnstileInstance | undefined>;
};

/**
 * Cloudflare Turnstile widget. Inside a `<form>` it adds a hidden
 * `cf-turnstile-response` input holding the token.
 */
export function Turnstile({ siteKey, ref, ...props }: Props): JSX.Element {
  return (
    <ReactTurnstile ref={ref} siteKey={siteKey ?? env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} {...props} />
  );
}
