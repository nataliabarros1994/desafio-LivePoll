'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'livepoll:voted-polls';

/**
 * Tracks which polls the *current browser* has voted in.
 *
 * This is a UX guardrail — not security. Without authentication we cannot
 * truly prevent the same person from re-voting, but we can stop accidental
 * double-clicks and give immediate "Você já votou" feedback. The server-side
 * `register_vote` RPC still re-checks the poll window.
 */
export function useVotedPolls() {
  const [voted, setVoted] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setVoted(new Set(JSON.parse(raw) as string[]));
      }
    } catch {
      // localStorage may be unavailable (private mode, blocked, etc.) —
      // graceful no-op.
    }
  }, []);

  const markVoted = useCallback((pollId: string) => {
    setVoted((prev) => {
      if (prev.has(pollId)) return prev;
      const next = new Set(prev);
      next.add(pollId);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const hasVoted = useCallback((pollId: string) => voted.has(pollId), [voted]);

  return { hasVoted, markVoted };
}
