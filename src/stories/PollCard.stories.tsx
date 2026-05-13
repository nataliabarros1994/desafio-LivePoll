import type { Meta, StoryObj } from '@storybook/react';

import { PollCard } from '@/components/poll/poll-card';
import { makePoll } from '@/tests/fixtures/poll.fixture';

const meta = {
  title: 'Poll/PollCard',
  component: PollCard,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 380 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PollCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Live: Story = {
  args: { poll: makePoll() },
};

export const NotStarted: Story = {
  args: {
    poll: makePoll({
      start_date: new Date(Date.now() + 86_400_000).toISOString(),
      end_date: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      status: 'not_started',
      options: [],
    }),
  },
};

export const Finished: Story = {
  args: {
    poll: makePoll({
      start_date: new Date(Date.now() - 7 * 86_400_000).toISOString(),
      end_date: new Date(Date.now() - 86_400_000).toISOString(),
      status: 'finished',
    }),
  },
};

export const NoVotesYet: Story = {
  args: {
    poll: makePoll({
      options: [
        { id: 'a', poll_id: 'p', text: 'Sim', votes: 0, percentage: 0 },
        { id: 'b', poll_id: 'p', text: 'Não', votes: 0, percentage: 0 },
        { id: 'c', poll_id: 'p', text: 'Talvez', votes: 0, percentage: 0 },
      ],
      totalVotes: 0,
    }),
  },
};
