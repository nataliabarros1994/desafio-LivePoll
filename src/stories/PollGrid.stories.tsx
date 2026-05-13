import type { Meta, StoryObj } from '@storybook/react';

import { PollGrid } from '@/components/poll/poll-grid';
import { makePoll } from '@/tests/fixtures/poll.fixture';

const meta = {
  title: 'Poll/PollGrid',
  component: PollGrid,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof PollGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

const polls = [
  makePoll({ id: '1' }),
  makePoll({
    id: '2',
    title: 'Café ou chá durante o code review?',
    status: 'not_started',
    start_date: new Date(Date.now() + 86_400_000).toISOString(),
    end_date: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  }),
  makePoll({
    id: '3',
    title: 'Retrospectiva — qual ferramenta usamos mais?',
    status: 'finished',
    start_date: new Date(Date.now() - 7 * 86_400_000).toISOString(),
    end_date: new Date(Date.now() - 86_400_000).toISOString(),
  }),
];

export const Default: Story = { args: { polls } };
