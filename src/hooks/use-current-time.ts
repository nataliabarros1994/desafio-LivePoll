'use client';

import { useEffect, useState } from 'react';

/**
 * Ticks `now` at a regular interval. Useful for any UI that depends on the
 * wall clock — relative timestamps, status badges, countdowns.
 *
 * Returns `null` on the server render to keep SSR output deterministic,
 * then hydrates to the real clock once mounted.
 */
export function useCurrentTime(intervalMs = 30_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
