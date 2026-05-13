import { describe, expect, it } from 'vitest';

import { calculatePercentage, formatPercentage } from './calculate-percentage';

describe('calculatePercentage', () => {
  it('returns 0 when total is zero', () => {
    expect(calculatePercentage(5, 0)).toBe(0);
  });

  it('returns 0 when total is negative', () => {
    expect(calculatePercentage(5, -2)).toBe(0);
  });

  it('rounds to one fractional digit by default', () => {
    expect(calculatePercentage(1, 3)).toBe(33.3);
  });

  it('respects custom fraction digits', () => {
    expect(calculatePercentage(1, 3, 2)).toBe(33.33);
  });
});

describe('formatPercentage', () => {
  it('appends the percent sign', () => {
    expect(formatPercentage(1, 2)).toBe('50%');
  });
});
