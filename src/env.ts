import 'server-only';

import { z } from 'zod';

/**
 * Environment validation, server only (`server-only` fails the build if a
 * client component imports this, so Zod never ships to the browser). Client
 * components read `process.env.NEXT_PUBLIC_*` directly, which Next inlines at
 * build time.
 */

/**
 * Private variables, parsed on each `getServerEnv()` call.
 */
const serverSchema = z.object({
  TURNSTILE_SECRET_KEY: z.string().min(1, 'TURNSTILE_SECRET_KEY is required'),
  SENDGRID_API_KEY: z.string().min(1, 'SENDGRID_API_KEY is required'),
  SENDGRID_TO_EMAIL: z.email('Invalid SENDGRID_TO_EMAIL address'),
  SENDGRID_FROM_EMAIL: z.email('Invalid SENDGRID_FROM_EMAIL address'),
});

/**
 * Public variables (NEXT_PUBLIC_*). Validated when this module loads, which
 * the root layout does during the build: a missing site key fails the build.
 */
const publicSchema = z.object({
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z
    .string()
    .min(1, 'NEXT_PUBLIC_TURNSTILE_SITE_KEY is required for production'),
  NEXT_PUBLIC_ENABLE_ANALYTICS: z.string().optional(),
  NEXT_PUBLIC_VERCEL_ENV: z.enum(['production', 'preview', 'development']).optional(),
});

const publicEnv = publicSchema.parse(process.env);

/**
 * Analytics: `NEXT_PUBLIC_ENABLE_ANALYTICS` if set, otherwise on for Vercel
 * production and preview deployments and off locally.
 */
export const shouldEnableAnalytics =
  publicEnv.NEXT_PUBLIC_ENABLE_ANALYTICS === undefined
    ? publicEnv.NEXT_PUBLIC_VERCEL_ENV === 'production' ||
      publicEnv.NEXT_PUBLIC_VERCEL_ENV === 'preview'
    : publicEnv.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true';

/**
 * Private variables for server actions and route handlers.
 * @throws {ZodError} if a variable is missing or invalid
 */
export function getServerEnv(): z.infer<typeof serverSchema> {
  return serverSchema.parse(process.env);
}
