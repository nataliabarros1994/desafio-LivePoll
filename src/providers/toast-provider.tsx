'use client';

import { Toaster } from 'sonner';
import { useTheme } from 'next-themes';

/**
 * Global toast surface.
 *
 * Toasts are dispatched via `useToast` (see @/hooks/use-toast) — this
 * provider just renders the container and follows the active theme.
 */
export function ToastProvider() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      theme={(resolvedTheme as 'light' | 'dark') ?? 'system'}
    />
  );
}
