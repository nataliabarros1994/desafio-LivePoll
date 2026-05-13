'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { ErrorState } from '@/components/feedback/error-state';
import { PollHeader } from '@/components/poll/poll-header';
import { PollResults } from '@/components/poll/poll-results';
import { PollStats } from '@/components/poll/poll-stats';
import { Skeleton } from '@/components/ui/skeleton';
import { QUERY_KEYS } from '@/constants/config';
import { useCurrentTime } from '@/hooks/use-current-time';
import { usePollQuery } from '@/hooks/use-poll-query';
import { useRealtimeVotes } from '@/hooks/use-realtime-votes';
import { getPollStatus } from '@/utils/poll-status';
import type { Poll } from '@/types/poll.types';

interface PollDetailProps {
  pollId: string;
  initialPoll?: Poll;
}

export function PollDetail({ pollId, initialPoll }: PollDetailProps) {
  const queryClient = useQueryClient();

  // Hydrate React Query with the SSR data on first mount so usePollQuery
  // doesn't refetch immediately.
  useEffect(() => {
    if (initialPoll) {
      queryClient.setQueryData<Poll>(QUERY_KEYS.poll(pollId), initialPoll);
    }
  }, [initialPoll, pollId, queryClient]);

  const pollQuery = usePollQuery(pollId);
  useRealtimeVotes(pollId);

  const now = useCurrentTime(10_000);

  if (pollQuery.isLoading && !pollQuery.data) {
    return <PollDetailSkeleton />;
  }

  if (pollQuery.isError || !pollQuery.data) {
    return (
      <ErrorState
        title="Não foi possível carregar esta enquete"
        description={pollQuery.error?.message}
        onRetry={() => pollQuery.refetch()}
      />
    );
  }

  const poll: Poll = {
    ...pollQuery.data,
    status: getPollStatus(pollQuery.data, now ?? new Date()),
  };

  return (
    <article className="space-y-8">
      <PollHeader poll={poll} />
      <PollStats poll={poll} />
      <PollResults poll={poll} />
    </article>
  );
}

function PollDetailSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
