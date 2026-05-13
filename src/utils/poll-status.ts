import { POLL_STATUS_META } from '@/constants/config';
import type { PollStatus } from '@/types/poll.types';

interface PollLike {
  start_date: string;
  end_date: string;
}

/**
 * Derives the current poll status from its dates.
 *
 * Accepts a `now` argument for deterministic tests and SSR-vs-client
 * consistency — callers that don't pass one get the wall-clock time.
 */
export function getPollStatus(poll: PollLike, now: Date = new Date()): PollStatus {
  const nowMs = now.getTime();
  const startMs = new Date(poll.start_date).getTime();
  const endMs = new Date(poll.end_date).getTime();

  if (nowMs < startMs) return 'not_started';
  if (nowMs >= endMs) return 'finished';
  return 'in_progress';
}

export function getStatusLabel(status: PollStatus): string {
  return POLL_STATUS_META[status].label;
}

export function getStatusShortLabel(status: PollStatus): string {
  return POLL_STATUS_META[status].shortLabel;
}

/**
 * Tailwind class fragment for badge color tokens. Pairs with <StatusBadge />.
 */
export function getStatusColor(status: PollStatus): string {
  switch (status) {
    case 'in_progress':
      return 'bg-success/15 text-success border-success/30';
    case 'not_started':
      return 'bg-primary/10 text-primary border-primary/30';
    case 'finished':
      return 'bg-muted text-muted-foreground border-border';
  }
}

/**
 * True while the poll is open to votes — useful for disabling the vote UI.
 */
export function isPollOpenToVotes(poll: PollLike, now: Date = new Date()): boolean {
  return getPollStatus(poll, now) === 'in_progress';
}
