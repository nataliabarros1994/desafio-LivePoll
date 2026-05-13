'use client';

import { AnimatePresence, motion } from 'framer-motion';

import { PollCard } from '@/components/poll/poll-card';
import type { Poll } from '@/types/poll.types';

interface PollGridProps {
  polls: Poll[];
}

/**
 * Responsive grid of poll cards with enter/exit animations.
 *
 * AnimatePresence is keyed by poll id so realtime inserts/deletes (or filter
 * changes) get a graceful crossfade instead of a hard cut.
 */
export function PollGrid({ polls }: PollGridProps) {
  return (
    <motion.ul
      layout
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {polls.map((poll, index) => (
          <motion.li
            key={poll.id}
            layout
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <PollCard poll={poll} index={index} />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}
