import type { SupabaseClient } from '@supabase/supabase-js';

import { err, ok, toApiError } from '@/utils/result';
import type { VoteInput } from '@/schemas/vote.schema';
import type { Database } from '@/types/database.types';
import type { Result } from '@/types/api.types';
import type { VoteAck } from '@/types/vote.types';

type Client = SupabaseClient<Database>;

/**
 * Anonymous voting service.
 *
 * Always goes through the `register_vote` RPC so the increment is atomic and
 * the poll window is re-checked on the server. We never expose a raw UPDATE
 * to the client.
 */
export const votesService = {
  async submit(client: Client, input: VoteInput): Promise<Result<VoteAck>> {
    try {
      const { data, error } = await client.rpc('register_vote', {
        p_option_id: input.optionId,
      });

      if (error) {
        return err({
          code: mapVoteErrorCode(error.message),
          message: mapVoteErrorMessage(error.message),
          cause: error,
        });
      }
      if (!data) {
        return err({ code: 'vote_unknown', message: 'Não foi possível confirmar o voto' });
      }

      return ok({
        optionId: data.id,
        pollId: data.poll_id,
        votes: data.votes,
      });
    } catch (cause) {
      return err(toApiError(cause, 'vote_submit_failed'));
    }
  },
};

function mapVoteErrorCode(raw: string): string {
  if (raw.includes('poll_not_started')) return 'poll_not_started';
  if (raw.includes('poll_closed')) return 'poll_closed';
  if (raw.includes('option_not_found')) return 'option_not_found';
  return 'vote_submit_failed';
}

function mapVoteErrorMessage(raw: string): string {
  if (raw.includes('poll_not_started')) return 'Esta enquete ainda não começou';
  if (raw.includes('poll_closed')) return 'Esta enquete já foi encerrada';
  if (raw.includes('option_not_found')) return 'Opção não encontrada';
  return 'Não foi possível registrar seu voto';
}
