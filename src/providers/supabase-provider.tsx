'use client';

import { createContext, useContext, useMemo } from 'react';

import { getSupabaseBrowserClient } from '@/lib/supabase/client';

type SupabaseClient = ReturnType<typeof getSupabaseBrowserClient>;

const SupabaseContext = createContext<SupabaseClient | null>(null);

/**
 * Exposes the browser Supabase client through React context.
 * Voting is anonymous in LivePoll, so we don't track auth state here.
 */
export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  return <SupabaseContext.Provider value={supabase}>{children}</SupabaseContext.Provider>;
}

export function useSupabaseContext(): SupabaseClient {
  const client = useContext(SupabaseContext);
  if (!client) {
    throw new Error('useSupabaseContext must be used inside <SupabaseProvider>.');
  }
  return client;
}
