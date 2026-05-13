'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/constants/config';
import { useSupabase } from '@/hooks/use-supabase';
import { pollsService } from '@/services/polls.service';
import type { CreatePollInput } from '@/schemas/poll.schema';
import type { Poll } from '@/types/poll.types';

export function useCreatePollMutation() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation<Poll, Error, CreatePollInput>({
    mutationFn: async (input) => {
      const result = await pollsService.create(supabase, input);
      if (!result.ok) throw new Error(result.error.message);
      return result.data;
    },
    onSuccess: (poll) => {
      queryClient.setQueryData<Poll>(QUERY_KEYS.poll(poll.id), poll);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.polls });
    },
  });
}
