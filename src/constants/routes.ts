/**
 * Centralized route registry.
 * Always import from here instead of hard-coding strings.
 */

export const ROUTES = {
  home: '/',
  newPoll: '/polls/new',
  poll: (id: string) => `/polls/${id}` as const,
  api: {
    health: '/api/health',
  },
} as const;
