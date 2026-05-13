'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { QUERY_KEYS } from '@/constants/config';
import { useSupabase } from '@/hooks/use-supabase';
import { realtimeService } from '@/services/realtime.service';
import { calculatePercentage } from '@/utils/calculate-percentage';
import { getPollStatus } from '@/utils/poll-status';
import type { Poll } from '@/types/poll.types';

/**
 * Subscribes to vote updates for a single poll. Mutations from this client
 * (via useVoteMutation) come back through here as well, which is fine: the
 * cache update is idempotent.
 */
export function useRealtimeVotes(pollId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!pollId) return undefined;

    const handle = realtimeService.subscribeToPollVotes(supabase, pollId, {
      onOptionUpdated: (option) => {
        queryClient.setQueryData<Poll>(QUERY_KEYS.poll(pollId), (current) => {
          if (!current) return current;
          const nextOptions = current.options.map((existing) =>
            existing.id === option.id ? { ...existing, ...option } : existing,
          );
          const totalVotes = nextOptions.reduce((sum, o) => sum + o.votes, 0);
          return {
            ...current,
            options: nextOptions.map((o) => ({
              ...o,
              percentage: calculatePercentage(o.votes, totalVotes),
            })),
            totalVotes,
          };
        });
      },
      onPollUpdated: (poll) => {
        queryClient.setQueryData<Poll>(QUERY_KEYS.poll(pollId), (current) =>
          current ? { ...current, ...poll, status: getPollStatus(poll) } : current,
        );
      },
    });

    return handle.unsubscribe;
  }, [pollId, supabase, queryClient]);
}
