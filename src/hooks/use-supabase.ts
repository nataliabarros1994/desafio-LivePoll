'use client';

import { useSupabaseContext } from '@/providers/supabase-provider';

/**
 * Returns the singleton browser Supabase client from context.
 * Sugar over `useSupabaseContext()` so call sites read cleaner.
 */
export function useSupabase() {
  return useSupabaseContext();
}
