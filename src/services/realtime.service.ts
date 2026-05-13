import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database.types';
import type { PollOptionRow, PollRow } from '@/types/poll.types';

type Client = SupabaseClient<Database>;

interface RealtimeHandle {
  channel: RealtimeChannel;
  unsubscribe: () => void;
}

interface PollsListListeners {
  onPollInserted?: (poll: PollRow) => void;
  onPollUpdated?: (poll: PollRow) => void;
  onOptionUpdated?: (option: PollOptionRow) => void;
}

interface PollDetailListeners {
  onOptionUpdated?: (option: PollOptionRow) => void;
  onPollUpdated?: (poll: PollRow) => void;
}

/**
 * Centralizes Supabase Realtime wiring so React hooks stay tiny.
 *
 * Two factories:
 *   - subscribeToPollsList: listen across the whole catalogue (Home page).
 *   - subscribeToPollVotes: scoped to a single poll (Detail page) — uses a
 *     server-side filter so we don't pay to receive every option update in
 *     the system.
 *
 * Each factory returns `{ channel, unsubscribe }` so the caller can clean up
 * deterministically in a useEffect teardown.
 */
export const realtimeService = {
  subscribeToPollsList(client: Client, listeners: PollsListListeners): RealtimeHandle {
    const channel = client
      .channel('public:polls:list')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'polls' },
        (payload) => listeners.onPollInserted?.(payload.new as PollRow),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'polls' },
        (payload) => listeners.onPollUpdated?.(payload.new as PollRow),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'poll_options' },
        (payload) => listeners.onOptionUpdated?.(payload.new as PollOptionRow),
      )
      .subscribe();

    return {
      channel,
      unsubscribe: () => {
        void client.removeChannel(channel);
      },
    };
  },

  subscribeToPollVotes(
    client: Client,
    pollId: string,
    listeners: PollDetailListeners,
  ): RealtimeHandle {
    const channel = client
      .channel(`public:polls:${pollId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'poll_options',
          filter: `poll_id=eq.${pollId}`,
        },
        (payload) => listeners.onOptionUpdated?.(payload.new as PollOptionRow),
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'polls',
          filter: `id=eq.${pollId}`,
        },
        (payload) => listeners.onPollUpdated?.(payload.new as PollRow),
      )
      .subscribe();

    return {
      channel,
      unsubscribe: () => {
        void client.removeChannel(channel);
      },
    };
  },
};
