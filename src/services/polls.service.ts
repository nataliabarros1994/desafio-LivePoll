import type { SupabaseClient } from '@supabase/supabase-js';

import { calculatePercentage } from '@/utils/calculate-percentage';
import { getPollStatus } from '@/utils/poll-status';
import { err, ok, toApiError } from '@/utils/result';
import type { CreatePollInput } from '@/schemas/poll.schema';
import type { Database } from '@/types/database.types';
import type { Poll, PollOption, PollRow, PollOptionRow } from '@/types/poll.types';
import type { Result } from '@/types/api.types';

type Client = SupabaseClient<Database>;

/**
 * Pure data-access layer for polls.
 *
 * Methods accept the Supabase client as an argument so the same code runs
 * from Server Components, Server Actions, Route Handlers and the browser.
 * Results are returned as `Result<T>` instead of thrown — hooks unwrap and
 * re-throw to play nice with React Query.
 */
export const pollsService = {
  /**
   * Lists polls + their joined options, ordered newest-first.
   * Filtering and sorting beyond ORDER BY are intentionally done client-side
   * because the dataset is small and "Em andamento" depends on `now()`,
   * which the SQL window can drift past between requests.
   */
  async list(client: Client): Promise<Result<Poll[]>> {
    try {
      const { data, error } = await client
        .from('polls')
        .select('*, options:poll_options(*)')
        .order('created_at', { ascending: false });

      if (error) return err(toApiError(error, 'polls_list_failed'));
      return ok((data ?? []).map(hydratePoll));
    } catch (cause) {
      return err(toApiError(cause, 'polls_list_failed'));
    }
  },

  async getById(client: Client, id: string): Promise<Result<Poll>> {
    try {
      const { data, error } = await client
        .from('polls')
        .select('*, options:poll_options(*)')
        .eq('id', id)
        .maybeSingle();

      if (error) return err(toApiError(error, 'poll_get_failed'));
      if (!data) return err({ code: 'poll_not_found', message: 'Enquete não encontrada', status: 404 });

      return ok(hydratePoll(data));
    } catch (cause) {
      return err(toApiError(cause, 'poll_get_failed'));
    }
  },

  async create(client: Client, input: CreatePollInput): Promise<Result<Poll>> {
    try {
      const startIso = new Date(input.startDate).toISOString();
      const endIso = new Date(input.endDate).toISOString();

      const { data: poll, error } = await client
        .from('polls')
        .insert({
          title: input.title,
          start_date: startIso,
          end_date: endIso,
        })
        .select()
        .single();

      if (error || !poll) return err(toApiError(error, 'poll_create_failed'));

      const optionsPayload = input.options.map((option) => ({
        poll_id: poll.id,
        text: option.text,
      }));

      const { data: options, error: optionsError } = await client
        .from('poll_options')
        .insert(optionsPayload)
        .select();

      if (optionsError) {
        // Best-effort cleanup so we don't leave an orphan poll behind.
        await client.from('polls').delete().eq('id', poll.id);
        return err(toApiError(optionsError, 'poll_options_create_failed'));
      }

      return ok(hydratePoll({ ...poll, options: options ?? [] }));
    } catch (cause) {
      return err(toApiError(cause, 'poll_create_failed'));
    }
  },
};

export type PollWithOptionsRow = PollRow & { options: PollOptionRow[] };

/**
 * Turns a raw Supabase row + joined options into the domain `Poll` shape.
 * Computes percentages, total votes, and derived status so the UI doesn't
 * have to re-implement the math everywhere.
 */
export function hydratePoll(row: PollWithOptionsRow): Poll {
  const options = (row.options ?? [])
    .slice()
    .sort((a, b) => a.text.localeCompare(b.text));

  const totalVotes = options.reduce((sum, option) => sum + option.votes, 0);

  const hydratedOptions: PollOption[] = options.map((option) => ({
    ...option,
    percentage: calculatePercentage(option.votes, totalVotes),
  }));

  return {
    ...row,
    options: hydratedOptions,
    totalVotes,
    status: getPollStatus(row),
  };
}
