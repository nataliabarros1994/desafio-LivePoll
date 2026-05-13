'use client';

import { toast } from 'sonner';

/**
 * Thin wrapper over `sonner` that keeps every call site consistent and lets
 * us swap toast libraries without touching dozens of files.
 */
export function useToast() {
  return {
    success: (message: string, description?: string) => toast.success(message, { description }),
    error: (message: string, description?: string) => toast.error(message, { description }),
    info: (message: string, description?: string) => toast.message(message, { description }),
    warning: (message: string, description?: string) => toast.warning(message, { description }),
    promise: toast.promise,
    dismiss: toast.dismiss,
  };
}
