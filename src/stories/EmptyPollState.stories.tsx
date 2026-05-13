import type { Meta, StoryObj } from '@storybook/react';

import { EmptyPollState } from '@/components/poll/empty-poll-state';

const meta = {
  title: 'Poll/EmptyPollState',
  component: EmptyPollState,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
} satisfies Meta<typeof EmptyPollState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NoPolls: Story = {};

export const FilteredEmpty: Story = {
  args: { filtered: true, onResetFilters: () => undefined },
};
