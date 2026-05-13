'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

import { PollProgressBar } from '@/components/poll/poll-progress-bar';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type { PollOption } from '@/types/poll.types';

interface VoteOptionProps {
  option: PollOption;
  /** True when this option is currently the leader (highlight). */
  isLeader: boolean;
  /** True after the user has voted (or the poll is closed) — show progress. */
  revealResults: boolean;
  /** True when this option is the one the user picked. */
  isUserChoice?: boolean;
  /** Disable interaction (poll closed, mutation pending, etc.). */
  disabled?: boolean;
  /** Pending state while the vote mutation is in flight on this option. */
  pending?: boolean;
  onVote: () => void;
}

/**
 * One vote-able row.
 *
 * Two visual modes:
 *  - "selectable" (before vote / while poll is open) — emphasises the click target.
 *  - "results"    (after vote / when poll is finished) — shows the progress bar.
 */
export function VoteOption({
  option,
  isLeader,
  revealResults,
  isUserChoice = false,
  disabled = false,
  pending = false,
  onVote,
}: VoteOptionProps) {
  const interactive = !revealResults && !disabled;

  return (
    <motion.button
      type="button"
      onClick={interactive ? onVote : undefined}
      disabled={!interactive || pending}
      whileTap={interactive ? { scale: 0.99 } : undefined}
      className={cn(
        'group relative w-full overflow-hidden rounded-xl border bg-background px-4 py-3 text-left transition-colors',
        interactive
          ? 'hover:border-primary/50 hover:bg-primary/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          : 'cursor-default',
        isUserChoice && 'border-primary/60 bg-primary/[0.06]',
        revealResults && isLeader && 'border-primary/40',
      )}
      aria-pressed={isUserChoice || undefined}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'flex size-6 items-center justify-center rounded-full border text-xs font-semibold transition-colors',
              isUserChoice
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-muted text-muted-foreground group-hover:border-primary/40 group-hover:text-primary',
            )}
          >
            {pending ? (
              <Spinner size="xs" />
            ) : isUserChoice ? (
              <Check className="size-3.5" />
            ) : (
              ''
            )}
          </span>
          <span className="text-sm font-medium">{option.text}</span>
        </div>

        {revealResults ? (
          <span className="shrink-0 font-mono text-xs text-muted-foreground">
            {option.percentage.toFixed(0)}% · {option.votes}
          </span>
        ) : null}
      </div>

      {revealResults ? (
        <div className="mt-3">
          <PollProgressBar
            percentage={option.percentage}
            isLeader={isLeader}
            ariaLabel={`${option.text}: ${option.percentage.toFixed(0)} por cento`}
          />
        </div>
      ) : null}
    </motion.button>
  );
}
