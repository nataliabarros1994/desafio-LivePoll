'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { ErrorState } from '@/components/feedback/error-state';
import { EmptyPollState } from '@/components/poll/empty-poll-state';
import { PollCardSkeleton } from '@/components/poll/poll-card-skeleton';
import { PollFilters } from '@/components/poll/poll-filters';
import { PollGrid } from '@/components/poll/poll-grid';
import { PAGINATION, type SortOption, type StatusFilter } from '@/constants/config';
import { ROUTES } from '@/constants/routes';
import { useCurrentTime } from '@/hooks/use-current-time';
import { useDebounce } from '@/hooks/use-debounce';
import { usePollsQuery } from '@/hooks/use-polls-query';
import { useRealtimePolls } from '@/hooks/use-realtime-polls';
import { DEFAULT_FILTERS } from '@/schemas/filters.schema';
import { getPollStatus } from '@/utils/poll-status';
import type { Poll } from '@/types/poll.types';

export default function HomePage() {
  const [status, setStatus] = useState<StatusFilter>(DEFAULT_FILTERS.status);
  const [sort, setSort] = useState<SortOption>(DEFAULT_FILTERS.sort);
  const [search, setSearch] = useState(DEFAULT_FILTERS.search);
  const debouncedSearch = useDebounce(search, 200);

  const pollsQuery = usePollsQuery();
  useRealtimePolls();

  const now = useCurrentTime(30_000);

  const polls = pollsQuery.data ?? [];

  const filteredPolls = useMemo(() => {
    const haystack = debouncedSearch.trim().toLowerCase();
    const reference = now ?? new Date();

    const withDerivedStatus: Poll[] = polls.map((poll) => ({
      ...poll,
      status: getPollStatus(poll, reference),
    }));

    const filtered = withDerivedStatus.filter((poll) => {
      if (status !== 'all' && poll.status !== status) return false;
      if (haystack.length > 0 && !poll.title.toLowerCase().includes(haystack)) return false;
      return true;
    });

    switch (sort) {
      case 'oldest':
        filtered.sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );
        break;
      case 'most_voted':
        filtered.sort((a, b) => b.totalVotes - a.totalVotes);
        break;
      case 'ending_soon': {
        const t = reference.getTime();
        filtered.sort((a, b) => {
          const aDelta = new Date(a.end_date).getTime() - t;
          const bDelta = new Date(b.end_date).getTime() - t;
          // Future endings first (ascending), then past endings.
          const aKey = aDelta >= 0 ? aDelta : Number.POSITIVE_INFINITY;
          const bKey = bDelta >= 0 ? bDelta : Number.POSITIVE_INFINITY;
          return aKey - bKey;
        });
        break;
      }
      case 'recent':
      default:
        filtered.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
        break;
    }

    return filtered.slice(0, PAGINATION.maxPageSize);
  }, [polls, status, sort, debouncedSearch, now]);

  const isFilteredEmpty =
    polls.length > 0 && filteredPolls.length === 0 && !pollsQuery.isLoading;

  const resetFilters = () => {
    setStatus('all');
    setSort('recent');
    setSearch('');
  };

  return (
    <Container className="space-y-8 py-10">
      <PageHeader
        title="Enquetes em tempo real"
        description="Crie enquetes, compartilhe o link e veja os votos chegarem ao vivo."
        actions={
          <Button asChild>
            <Link href={ROUTES.newPoll}>
              <Plus className="size-4" />
              Nova enquete
            </Link>
          </Button>
        }
      />

      <PollFilters
        status={status}
        sort={sort}
        search={search}
        onStatusChange={setStatus}
        onSortChange={setSort}
        onSearchChange={setSearch}
      />

      {pollsQuery.isError ? (
        <ErrorState
          title="Não foi possível carregar as enquetes"
          description={pollsQuery.error?.message}
          onRetry={() => pollsQuery.refetch()}
        />
      ) : pollsQuery.isLoading ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i}>
              <PollCardSkeleton />
            </li>
          ))}
        </ul>
      ) : filteredPolls.length === 0 ? (
        <EmptyPollState filtered={isFilteredEmpty} onResetFilters={resetFilters} />
      ) : (
        <PollGrid polls={filteredPolls} />
      )}
    </Container>
  );
}
