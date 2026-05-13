'use client';

import { useCallback, useState } from 'react';

import { copyToClipboard } from '@/utils/copy-to-clipboard';

/**
 * Returns a `copy` callback and a transient `copied` flag (resets after
 * `resetMs`). Pair with toast feedback for the user.
 */
export function useCopyToClipboard(resetMs = 2000) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text: string) => {
      const success = await copyToClipboard(text);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), resetMs);
      }
      return success;
    },
    [resetMs],
  );

  return { copy, copied };
}
