'use client';

import { QueryProvider } from './query-provider';
import { SupabaseProvider } from './supabase-provider';
import { ThemeProvider } from './theme-provider';
import { ToastProvider } from './toast-provider';

/**
 * App-wide provider chain.
 *
 * Order matters:
 *   Theme  → applies the theme class before any UI mounts.
 *   Query  → required by every data hook.
 *   Supabase → exposes the browser client to Query hooks.
 *   Toast  → reads theme, so it must sit *inside* ThemeProvider.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <QueryProvider>
        <SupabaseProvider>
          {children}
          <ToastProvider />
        </SupabaseProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

export { ThemeProvider } from './theme-provider';
export { QueryProvider } from './query-provider';
export { SupabaseProvider, useSupabaseContext } from './supabase-provider';
export { ToastProvider } from './toast-provider';
