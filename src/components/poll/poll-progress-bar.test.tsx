import { describe, expect, it } from 'vitest';

import { PollProgressBar } from './poll-progress-bar';
import { render, screen } from '@/tests/test-utils';

describe('<PollProgressBar />', () => {
  it('exposes aria-valuenow with the clamped percentage', () => {
    render(<PollProgressBar percentage={73.4} ariaLabel="Opção A" />);
    const bar = screen.getByRole('progressbar', { name: 'Opção A' });
    expect(bar).toHaveAttribute('aria-valuenow', '73.4');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('clamps values outside 0–100', () => {
    render(<PollProgressBar percentage={120} ariaLabel="overflow" />);
    expect(screen.getByRole('progressbar', { name: 'overflow' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    );
  });
});
