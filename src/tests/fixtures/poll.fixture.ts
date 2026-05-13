import { calculatePercentage } from '@/utils/calculate-percentage';
import { getPollStatus } from '@/utils/poll-status';
import type { Poll, PollOption, PollOptionRow, PollRow } from '@/types/poll.types';

export function makePollOption(overrides: Partial<PollOptionRow> = {}): PollOptionRow {
  return {
    id: overrides.id ?? 'opt-1',
    poll_id: overrides.poll_id ?? 'poll-1',
    text: overrides.text ?? 'Option 1',
    votes: overrides.votes ?? 0,
  };
}

export function makePollRow(overrides: Partial<PollRow> = {}): PollRow {
  const now = Date.now();
  return {
    id: overrides.id ?? 'a8e4f9c0-0000-4000-8000-000000000001',
    title: overrides.title ?? 'Qual o melhor framework full-stack em 2026?',
    start_date: overrides.start_date ?? new Date(now - 3_600_000).toISOString(),
    end_date: overrides.end_date ?? new Date(now + 6 * 86_400_000).toISOString(),
    created_at: overrides.created_at ?? new Date(now - 7_200_000).toISOString(),
  };
}

export function makePoll(overrides: Partial<Poll> = {}): Poll {
  const row = makePollRow(overrides);

  const baseOptions: PollOptionRow[] = overrides.options ?? [
    makePollOption({ id: 'opt-1', poll_id: row.id, text: 'Next.js', votes: 42 }),
    makePollOption({ id: 'opt-2', poll_id: row.id, text: 'Remix', votes: 18 }),
    makePollOption({ id: 'opt-3', poll_id: row.id, text: 'SvelteKit', votes: 11 }),
  ];

  const totalVotes = baseOptions.reduce((sum, option) => sum + option.votes, 0);
  const options: PollOption[] = baseOptions.map((option) => ({
    ...option,
    percentage: calculatePercentage(option.votes, totalVotes),
  }));

  return {
    ...row,
    options,
    totalVotes,
    status: overrides.status ?? getPollStatus(row),
  };
}
