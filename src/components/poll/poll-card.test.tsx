import { describe, expect, it } from 'vitest';

import { PollCard } from './poll-card';
import { makePoll } from '@/tests/fixtures/poll.fixture';
import { render, screen } from '@/tests/test-utils';

describe('<PollCard />', () => {
  it('renders the title, status label and total votes', () => {
    const poll = makePoll();
    render(<PollCard poll={poll} />);

    expect(screen.getByText(poll.title)).toBeInTheDocument();
    expect(screen.getByText(/Ao vivo|Encerrado|Em breve/)).toBeInTheDocument();
    expect(screen.getByText(/71 votos/)).toBeInTheDocument();
  });

  it('links to the poll detail page', () => {
    const poll = makePoll({ id: 'pid-123' });
    render(<PollCard poll={poll} />);

    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/polls/pid-123');
  });
});
