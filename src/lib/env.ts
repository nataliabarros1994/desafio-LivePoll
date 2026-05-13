import { z } from 'zod';

/**
 * Centralized, type-safe environment variables.
 *
 * Server-only secrets MUST NOT be referenced from client code. Anything
 * prefixed with `NEXT_PUBLIC_` is inlined into the browser bundle by Next.js
 * and is therefore safe to expose.
 *
 * Validation runs at module load — a missing var fails fast at boot rather
 * than producing a confusing runtime crash later.
 */

const serverSchema = z.object({
  // Optional in LivePoll — only used by future admin jobs.
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  SUPABASE_PROJECT_ID: z.string().optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_APP_NAME: z.string().default('LivePoll'),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_ENABLE_ANALYTICS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  NEXT_PUBLIC_ENABLE_REALTIME: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
});

const processEnv = {
  // server
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_PROJECT_ID: process.env.SUPABASE_PROJECT_ID,
  NODE_ENV: process.env.NODE_ENV,
  // client — must be referenced explicitly so Next.js inlines them.
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS,
  NEXT_PUBLIC_ENABLE_REALTIME: process.env.NEXT_PUBLIC_ENABLE_REALTIME,
};

const isServer = typeof window === 'undefined';

const merged = isServer
  ? serverSchema.merge(clientSchema).safeParse(processEnv)
  : clientSchema.safeParse(processEnv);

if (!merged.success) {
  console.error(
    '[LivePoll] Invalid environment variables:',
    merged.error.flatten().fieldErrors,
  );
  throw new Error('Invalid environment variables — see logs above.');
}

export const env = merged.data as z.infer<typeof clientSchema> &
  Partial<z.infer<typeof serverSchema>>;
