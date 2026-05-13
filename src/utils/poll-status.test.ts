import { describe, expect, it } from 'vitest';

import { getPollStatus, getStatusLabel, isPollOpenToVotes } from './poll-status';

const REFERENCE = new Date('2026-05-12T12:00:00Z');

const buildPoll = (start: string, end: string) => ({ start_date: start, end_date: end });

describe('getPollStatus', () => {
  it('returns not_started when now is before start', () => {
    expect(
      getPollStatus(buildPoll('2026-05-13T00:00:00Z', '2026-05-20T00:00:00Z'), REFERENCE),
    ).toBe('not_started');
  });

  it('returns in_progress when now is inside the window', () => {
    expect(
      getPollStatus(buildPoll('2026-05-12T00:00:00Z', '2026-05-20T00:00:00Z'), REFERENCE),
    ).toBe('in_progress');
  });

  it('returns finished when now is at or past the end', () => {
    expect(
      getPollStatus(buildPoll('2026-05-01T00:00:00Z', '2026-05-12T12:00:00Z'), REFERENCE),
    ).toBe('finished');
  });

  it('is inclusive on start_date', () => {
    expect(
      getPollStatus(buildPoll('2026-05-12T12:00:00Z', '2026-05-12T13:00:00Z'), REFERENCE),
    ).toBe('in_progress');
  });
});

describe('getStatusLabel', () => {
  it('returns localized labels', () => {
    expect(getStatusLabel('not_started')).toBe('Não iniciado');
    expect(getStatusLabel('in_progress')).toBe('Em andamento');
    expect(getStatusLabel('finished')).toBe('Finalizado');
  });
});

describe('isPollOpenToVotes', () => {
  it('only returns true while in_progress', () => {
    expect(
      isPollOpenToVotes(buildPoll('2026-05-13T00:00:00Z', '2026-05-20T00:00:00Z'), REFERENCE),
    ).toBe(false);
    expect(
      isPollOpenToVotes(buildPoll('2026-05-12T00:00:00Z', '2026-05-20T00:00:00Z'), REFERENCE),
    ).toBe(true);
    expect(
      isPollOpenToVotes(buildPoll('2026-05-01T00:00:00Z', '2026-05-12T12:00:00Z'), REFERENCE),
    ).toBe(false);
  });
});
