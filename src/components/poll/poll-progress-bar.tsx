'use client';

import { motion } from 'framer-motion';

import { cn } from '@/lib/utils';

interface PollProgressBarProps {
  /** 0–100 */
  percentage: number;
  /** Highlight as the current leader. */
  isLeader?: boolean;
  /** Track height — tweak per surface. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  ariaLabel?: string;
}

const HEIGHT: Record<NonNullable<PollProgressBarProps['size']>, string> = {
  sm: 'h-2',
  md: 'h-2.5',
  lg: 'h-3',
};

/**
 * Animated progress bar used in PollResults / PollStats. The bar width
 * tweens whenever the percentage changes, giving the realtime updates a
 * subtle, satisfying motion.
 */
export function PollProgressBar({
  percentage,
  isLeader = false,
  size = 'md',
  className,
  ariaLabel,
}: PollProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percentage));

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-muted',
        HEIGHT[size],
        className,
      )}
    >
      <motion.div
        className={cn(
          'h-full rounded-full',
          isLeader
            ? 'bg-gradient-to-r from-primary to-primary/70'
            : 'bg-gradient-to-r from-primary/70 to-primary/40',
        )}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
