import type { ApiError, Result } from '@/types/api.types';

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function err(error: ApiError): Result<never> {
  return { ok: false, error };
}

/**
 * Normalises arbitrary thrown values into an `ApiError`.
 * Use inside service catch blocks to keep the Result contract honest.
 */
export function toApiError(input: unknown, fallbackCode = 'unknown_error'): ApiError {
  if (input instanceof Error) {
    return { code: fallbackCode, message: input.message, cause: input };
  }
  if (typeof input === 'string') {
    return { code: fallbackCode, message: input };
  }
  return { code: fallbackCode, message: 'Unknown error', cause: input };
}
