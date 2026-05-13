import type { Meta, StoryObj } from '@storybook/react';

import { StatusBadge } from '@/components/poll/status-badge';

const meta = {
  title: 'Poll/StatusBadge',
  component: StatusBadge,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
} satisfies Meta<typeof StatusBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NotStarted: Story = { args: { status: 'not_started' } };
export const InProgress: Story = { args: { status: 'in_progress' } };
export const Finished: Story = { args: { status: 'finished' } };
export const CompactInProgress: Story = { args: { status: 'in_progress', compact: true } };
