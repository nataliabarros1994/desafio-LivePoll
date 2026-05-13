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
 * Subscribes to global poll + option changes so the Home grid never goes
 * stale. Updates are applied directly to the React Query cache to avoid
 * round-tripping back to the database.
 */
export function useRealtimePolls() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handle = realtimeService.subscribeToPollsList(supabase, {
      onPollInserted: (poll) => {
        queryClient.setQueryData<Poll[]>(QUERY_KEYS.pollsList(), (current) => {
          if (!current) return current;
          if (current.some((p) => p.id === poll.id)) return current;
          return [
            {
              ...poll,
              options: [],
              totalVotes: 0,
              status: getPollStatus(poll),
            },
            ...current,
          ];
        });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.pollsList() });
      },
      onPollUpdated: (poll) => {
        queryClient.setQueryData<Poll[]>(QUERY_KEYS.pollsList(), (current) =>
          current?.map((p) =>
            p.id === poll.id ? { ...p, ...poll, status: getPollStatus(poll) } : p,
          ),
        );
      },
      onOptionUpdated: (option) => {
        queryClient.setQueryData<Poll[]>(QUERY_KEYS.pollsList(), (current) =>
          current?.map((poll) => {
            if (poll.id !== option.poll_id) return poll;
            const nextOptions = poll.options.map((existing) =>
              existing.id === option.id ? { ...existing, ...option } : existing,
            );
            const totalVotes = nextOptions.reduce((sum, o) => sum + o.votes, 0);
            return {
              ...poll,
              options: nextOptions.map((o) => ({
                ...o,
                percentage: calculatePercentage(o.votes, totalVotes),
              })),
              totalVotes,
            };
          }),
        );
      },
    });

    return handle.unsubscribe;
  }, [supabase, queryClient]);
}
