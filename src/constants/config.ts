import type { PollStatus } from '@/types/poll.types';

/**
 * Static application configuration.
 */

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? 'LivePoll';

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export const APP_DESCRIPTION =
  'Real-time polls for live audiences. Create a poll, share a link, and watch votes update live.';

export const SUPPORT_EMAIL = 'support@livepoll.dev';

/**
 * Poll-domain limits — mirrored by both Zod schemas and Supabase row checks.
 * Update in both places together.
 */
export const POLL_LIMITS = {
  titleMinLength: 4,
  titleMaxLength: 120,
  optionMinLength: 1,
  optionMaxLength: 80,
  minOptions: 3,
  maxOptions: 10,
} as const;

export const PAGINATION = {
  defaultPageSize: 24,
  maxPageSize: 100,
} as const;

/**
 * Centralized React Query keys.
 * Use these so cache invalidation stays in sync with subscriptions.
 */
export const QUERY_KEYS = {
  polls: ['polls'] as const,
  pollsList: (filters?: Record<string, unknown>) =>
    filters ? (['polls', 'list', filters] as const) : (['polls', 'list'] as const),
  poll: (id: string) => ['polls', id] as const,
} as const;

/**
 * Status filter values used by <PollFilters />. Includes "all".
 */
export const STATUS_FILTERS = ['all', 'not_started', 'in_progress', 'finished'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export const SORT_OPTIONS = ['recent', 'oldest', 'most_voted', 'ending_soon'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

/**
 * Display metadata for each PollStatus — labels & badge tone.
 * Used by both the badge component and any utility that wants to display
 * status text.
 */
export const POLL_STATUS_META: Record<
  PollStatus,
  { label: string; shortLabel: string; tone: 'neutral' | 'success' | 'muted' }
> = {
  not_started: { label: 'Não iniciado', shortLabel: 'Em breve', tone: 'neutral' },
  in_progress: { label: 'Em andamento', shortLabel: 'Ao vivo', tone: 'success' },
  finished: { label: 'Finalizado', shortLabel: 'Encerrado', tone: 'muted' },
};

export const STATUS_FILTER_META: Record<StatusFilter, { label: string }> = {
  all: { label: 'Todas' },
  not_started: { label: 'Não iniciadas' },
  in_progress: { label: 'Em andamento' },
  finished: { label: 'Finalizadas' },
};

export const SORT_META: Record<SortOption, { label: string }> = {
  recent: { label: 'Mais recentes' },
  oldest: { label: 'Mais antigas' },
  most_voted: { label: 'Mais votadas' },
  ending_soon: { label: 'Encerram em breve' },
};
