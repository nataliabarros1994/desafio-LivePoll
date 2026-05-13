'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants/config';
import { useSupabase } from '@/hooks/use-supabase';
import { calculatePercentage } from '@/utils/calculate-percentage';
import { votesService } from '@/services/votes.service';
import type { VoteInput } from '@/schemas/vote.schema';
import type { Poll } from '@/types/poll.types';
import type { VoteAck } from '@/types/vote.types';

interface VoteContext {
  previous: Poll | undefined;
}

/**
 * Optimistic vote mutation.
 *
 * 1. `onMutate` bumps the cached option's `votes` and re-derives percentages
 *    so the UI moves the moment the user clicks.
 * 2. The RPC fires in the background.
 * 3. On error we roll back to the snapshot taken in step 1.
 * 4. On settle we let React Query refetch — and Supabase Realtime will push
 *    the same delta to other tabs.
 */
export function useVoteMutation() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation<VoteAck, Error, VoteInput, VoteContext>({
    mutationFn: async (input) => {
      const result = await votesService.submit(supabase, input);
      if (!result.ok) throw new Error(result.error.message);
      return result.data;
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.poll(input.pollId) });
      const previous = queryClient.getQueryData<Poll>(QUERY_KEYS.poll(input.pollId));

      if (previous) {
        const nextOptions = previous.options.map((option) =>
          option.id === input.optionId
            ? { ...option, votes: option.votes + 1 }
            : option,
        );
        const totalVotes = nextOptions.reduce((sum, option) => sum + option.votes, 0);
        const withPercentages = nextOptions.map((option) => ({
          ...option,
          percentage: calculatePercentage(option.votes, totalVotes),
        }));

        queryClient.setQueryData<Poll>(QUERY_KEYS.poll(input.pollId), {
          ...previous,
          options: withPercentages,
          totalVotes,
        });
      }

      return { previous };
    },
    onError: (_error, input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(QUERY_KEYS.poll(input.pollId), context.previous);
      }
    },
    onSettled: (_data, _error, input) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.poll(input.pollId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.polls });
    },
  });
}
