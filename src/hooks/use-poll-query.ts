'use client';

import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants/config';
import { useSupabase } from '@/hooks/use-supabase';
import { pollsService } from '@/services/polls.service';
import type { Poll } from '@/types/poll.types';

export function usePollQuery(pollId: string | undefined) {
  const supabase = useSupabase();

  return useQuery<Poll>({
    queryKey: pollId ? QUERY_KEYS.poll(pollId) : ['polls', 'unknown'],
    enabled: Boolean(pollId),
    queryFn: async () => {
      const result = await pollsService.getById(supabase, pollId as string);
      if (!result.ok) throw new Error(result.error.message);
      return result.data;
    },
    staleTime: 15 * 1000,
  });
}
