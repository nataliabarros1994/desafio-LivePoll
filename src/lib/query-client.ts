import { QueryClient, defaultShouldDehydrateQuery, isServer } from '@tanstack/react-query';

/**
 * Sensible defaults for a real-time SaaS:
 *  - `staleTime: 30s` avoids refetch storms when Supabase Realtime is already
 *    pushing updates.
 *  - `gcTime: 5min` keeps recently-viewed polls warm during navigation.
 *  - Mutations don't retry by default — vote submissions should fail loudly.
 */
function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        gcTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (failureCount > 2) return false;
          // Don't retry on 4xx — those won't fix themselves.
          const status = (error as { status?: number })?.status;
          if (status && status >= 400 && status < 500) return false;
          return true;
        },
      },
      mutations: {
        retry: 0,
      },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) || query.state.status === 'pending',
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (isServer) {
    // Server: always create a fresh client per request to avoid cross-request leakage.
    return makeQueryClient();
  }
  // Browser: reuse a singleton so cache survives navigations.
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}
