'use client';

import { useEffect, useState } from 'react';

/**
 * Returns `value` after `delayMs` of no change. Useful for search inputs
 * and any field that triggers a network call on every keystroke.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(handle);
  }, [value, delayMs]);

  return debounced;
}
