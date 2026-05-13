import type { Meta, StoryObj } from '@storybook/react';

import { PollResults } from '@/components/poll/poll-results';
import { makePoll, makePollOption } from '@/tests/fixtures/poll.fixture';
import { calculatePercentage } from '@/utils/calculate-percentage';

const meta = {
  title: 'Poll/PollResults',
  component: PollResults,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PollResults>;

export default meta;

type Story = StoryObj<typeof meta>;

const optionRows = [
  makePollOption({ id: 'a', text: 'TypeScript', votes: 64 }),
  makePollOption({ id: 'b', text: 'JavaScript', votes: 28 }),
  makePollOption({ id: 'c', text: 'Outro', votes: 8 }),
];

const total = optionRows.reduce((sum, o) => sum + o.votes, 0);

export const InProgress: Story = {
  args: {
    poll: makePoll({
      title: 'Qual linguagem para o próximo projeto?',
      options: optionRows.map((o) => ({ ...o, percentage: calculatePercentage(o.votes, total) })),
      totalVotes: total,
      status: 'in_progress',
    }),
  },
};

export const Finished: Story = {
  args: {
    poll: makePoll({
      title: 'Retrospectiva — qual ferramenta usamos mais?',
      options: optionRows.map((o) => ({ ...o, percentage: calculatePercentage(o.votes, total) })),
      totalVotes: total,
      status: 'finished',
      end_date: new Date(Date.now() - 86_400_000).toISOString(),
    }),
  },
};
