/**
 * Generic result wrapper for service-layer functions.
 *
 * Services return `Result<T>` instead of throwing so callers (hooks, server
 * actions) can branch on `ok` without a try/catch and still get a typed
 * error payload.
 */

export type Result<T, E = ApiError> =
  | { ok: true; data: T }
  | { ok: false; error: E };

export interface ApiError {
  code: string;
  message: string;
  status?: number;
  cause?: unknown;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}
