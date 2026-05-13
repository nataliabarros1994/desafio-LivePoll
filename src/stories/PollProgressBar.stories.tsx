import type { Meta, StoryObj } from '@storybook/react';

import { PollProgressBar } from '@/components/poll/poll-progress-bar';

const meta = {
  title: 'Poll/PollProgressBar',
  component: PollProgressBar,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PollProgressBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Leader: Story = { args: { percentage: 64, isLeader: true } };
export const Follower: Story = { args: { percentage: 23, isLeader: false } };
export const Empty: Story = { args: { percentage: 0 } };
export const Full: Story = { args: { percentage: 100, isLeader: true } };
