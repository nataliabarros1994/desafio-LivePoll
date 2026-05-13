/**
 * Shared test helpers and re-exports.
 *
 * Vitest config wires `vitest.setup.ts` (jest-dom, matchMedia mock, etc.)
 * before any test runs. This file is for opt-in utilities each test imports
 * explicitly (render helpers, fixture builders…).
 */

export * from './test-utils';
