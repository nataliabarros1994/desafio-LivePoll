import 'server-only';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

import { env } from '@/lib/env';
import type { Database } from '@/types/database.types';

/**
 * Supabase client for Server Components and Route Handlers.
 *
 * Returns a fresh client per request bound to the incoming cookies. Do NOT
 * cache the result across requests.
 *
 * LivePoll doesn't ship auth (voting is anonymous), but we still go through
 * the SSR cookie adapter so the same code keeps working if you bolt auth on
 * later.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot mutate cookies — safe to ignore here.
          }
        },
      },
    },
  );
}
