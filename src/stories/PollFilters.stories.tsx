import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

import { PollFilters } from '@/components/poll/poll-filters';
import type { SortOption, StatusFilter } from '@/constants/config';

const meta = {
  title: 'Poll/PollFilters',
  component: PollFilters,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ minWidth: 720 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PollFilters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [status, setStatus] = useState<StatusFilter>('all');
    const [sort, setSort] = useState<SortOption>('recent');
    const [search, setSearch] = useState('');
    return (
      <PollFilters
        status={status}
        sort={sort}
        search={search}
        onStatusChange={setStatus}
        onSortChange={setSort}
        onSearchChange={setSearch}
      />
    );
  },
};

export const WithSearch: Story = {
  render: () => {
    const [status, setStatus] = useState<StatusFilter>('in_progress');
    const [sort, setSort] = useState<SortOption>('most_voted');
    const [search, setSearch] = useState('Next.js');
    return (
      <PollFilters
        status={status}
        sort={sort}
        search={search}
        onStatusChange={setStatus}
        onSortChange={setSort}
        onSearchChange={setSearch}
      />
    );
  },
};
