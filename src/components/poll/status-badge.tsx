import { CheckCircle2, Clock3, Radio } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { POLL_STATUS_META } from '@/constants/config';
import { cn } from '@/lib/utils';
import { getStatusColor } from '@/utils/poll-status';
import type { PollStatus } from '@/types/poll.types';

const ICONS: Record<PollStatus, React.ElementType> = {
  not_started: Clock3,
  in_progress: Radio,
  finished: CheckCircle2,
};

interface StatusBadgeProps {
  status: PollStatus;
  /** Render only the short label (used in compact cards). */
  compact?: boolean;
  className?: string;
}

export function StatusBadge({ status, compact = false, className }: StatusBadgeProps) {
  const Icon = ICONS[status];
  const meta = POLL_STATUS_META[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5 border px-2.5 py-1 font-medium uppercase tracking-wide [font-size:0.68rem]',
        getStatusColor(status),
        className,
      )}
    >
      <Icon
        className={cn('size-3.5', status === 'in_progress' && 'animate-pulse')}
        aria-hidden
      />
      {compact ? meta.shortLabel : meta.label}
    </Badge>
  );
}
