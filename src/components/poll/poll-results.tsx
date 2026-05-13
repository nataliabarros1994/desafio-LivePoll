'use client';

import { useEffect, useMemo, useState } from 'react';

import { ErrorState } from '@/components/feedback/error-state';
import { VoteOption } from '@/components/poll/vote-option';
import { useToast } from '@/hooks/use-toast';
import { useVoteMutation } from '@/hooks/use-vote-mutation';
import { useVotedPolls } from '@/hooks/use-voted-polls';
import { MESSAGES } from '@/constants/messages';
import type { Poll, PollOption } from '@/types/poll.types';

interface PollResultsProps {
  poll: Poll;
}

/**
 * Voting surface + live result list.
 *
 * The header (counters, status) lives in <PollStats /> / <PollHeader />. This
 * component owns the option list + the vote interaction.
 */
export function PollResults({ poll }: PollResultsProps) {
  const toast = useToast();
  const { hasVoted, markVoted } = useVotedPolls();
  const voteMutation = useVoteMutation();
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);
  const [chosenOptionId, setChosenOptionId] = useState<string | null>(null);

  const userAlreadyVoted = hasVoted(poll.id);
  const revealResults =
    userAlreadyVoted || poll.status !== 'in_progress' || poll.totalVotes > 0;

  const orderedOptions = useMemo<PollOption[]>(() => {
    if (!revealResults) return poll.options;
    return poll.options.slice().sort((a, b) => b.votes - a.votes);
  }, [poll.options, revealResults]);

  const leaderId = useMemo(() => {
    const sorted = poll.options.slice().sort((a, b) => b.votes - a.votes);
    const top = sorted[0];
    return top && top.votes > 0 ? top.id : undefined;
  }, [poll.options]);

  useEffect(() => {
    if (!voteMutation.isPending) setPendingOptionId(null);
  }, [voteMutation.isPending]);

  if (poll.options.length === 0) {
    return <ErrorState title="Enquete sem opções" description="Não há opções para votar." />;
  }

  const canVote = poll.status === 'in_progress' && !userAlreadyVoted;

  const handleVote = async (optionId: string) => {
    if (!canVote || voteMutation.isPending) return;
    setPendingOptionId(optionId);
    setChosenOptionId(optionId);
    try {
      await voteMutation.mutateAsync({ pollId: poll.id, optionId });
      markVoted(poll.id);
      toast.success(MESSAGES.poll.voted);
    } catch (error) {
      setChosenOptionId(null);
      toast.error(MESSAGES.poll.voteFailed, (error as Error).message);
    }
  };

  return (
    <section aria-label="Opções da enquete" className="space-y-3">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-muted-foreground">
          {canVote ? 'Escolha uma opção' : revealResults ? 'Resultados' : 'Opções'}
        </h2>
        {userAlreadyVoted && poll.status === 'in_progress' ? (
          <span className="rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[0.7rem] font-medium uppercase tracking-wider text-success">
            Você já votou
          </span>
        ) : null}
      </header>

      <ul className="space-y-2.5">
        {orderedOptions.map((option) => (
          <li key={option.id}>
            <VoteOption
              option={option}
              isLeader={option.id === leaderId}
              isUserChoice={option.id === chosenOptionId}
              revealResults={revealResults}
              disabled={!canVote}
              pending={pendingOptionId === option.id}
              onVote={() => handleVote(option.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
