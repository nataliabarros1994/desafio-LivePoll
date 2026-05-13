import Link from 'next/link';
import { Inbox, ListFilter, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/feedback/empty-state';
import { MESSAGES } from '@/constants/messages';
import { ROUTES } from '@/constants/routes';

interface EmptyPollStateProps {
  /** True when the list is empty BECAUSE of filters (vs. genuinely empty). */
  filtered?: boolean;
  onResetFilters?: () => void;
}

export function EmptyPollState({ filtered, onResetFilters }: EmptyPollStateProps) {
  if (filtered) {
    return (
      <EmptyState
        icon={ListFilter}
        title={MESSAGES.empty.filteredTitle}
        description={MESSAGES.empty.filteredDescription}
        action={
          onResetFilters ? (
            <Button variant="outline" size="sm" onClick={onResetFilters}>
              Limpar filtros
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <EmptyState
      icon={Inbox}
      title={MESSAGES.empty.pollsTitle}
      description={MESSAGES.empty.pollsDescription}
      action={
        <Button asChild>
          <Link href={ROUTES.newPoll}>
            <Plus className="size-4" />
            Criar enquete
          </Link>
        </Button>
      }
    />
  );
}
