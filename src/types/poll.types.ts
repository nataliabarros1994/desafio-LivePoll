import type { Database } from './database.types';

export type PollRow = Database['public']['Tables']['polls']['Row'];
export type PollInsert = Database['public']['Tables']['polls']['Insert'];
export type PollUpdate = Database['public']['Tables']['polls']['Update'];

export type PollOptionRow = Database['public']['Tables']['poll_options']['Row'];
export type PollOptionInsert = Database['public']['Tables']['poll_options']['Insert'];

/**
 * Derived poll status — computed from start_date / end_date / now().
 * Mirrors the labels used in the UI badges.
 */
export type PollStatus = 'not_started' | 'in_progress' | 'finished';

/**
 * Domain-level option: server row + UI-friendly percentage.
 */
export interface PollOption extends PollOptionRow {
  percentage: number;
}

/**
 * Domain-level poll: server row + joined options + derived counters.
 * UI components should consume this shape, NEVER the raw Supabase row.
 */
export interface Poll extends PollRow {
  options: PollOption[];
  totalVotes: number;
  status: PollStatus;
}
