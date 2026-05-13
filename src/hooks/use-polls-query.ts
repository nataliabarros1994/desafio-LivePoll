'use client';

import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants/config';
import { useSupabase } from '@/hooks/use-supabase';
import { pollsService } from '@/services/polls.service';
import type { Poll } from '@/types/poll.types';

/**
 * Lists every poll with its joined options. Filtering, sorting and search
 * happen client-side via <PollFilters /> so the same cached payload can
 * be reused as the user toggles between views.
 */
export function usePollsQuery() {
  const supabase = useSupabase();

  return useQuery<Poll[]>({
    queryKey: QUERY_KEYS.pollsList(),
    queryFn: async () => {
      const result = await pollsService.list(supabase);
      if (!result.ok) throw new Error(result.error.message);
      return result.data;
    },
    staleTime: 30 * 1000,
  });
}
