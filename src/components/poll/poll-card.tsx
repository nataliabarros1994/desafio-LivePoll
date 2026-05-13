'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Users } from 'lucide-react';
import Link from 'next/link';

import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/poll/status-badge';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import { formatRelativeTime, formatShortDate } from '@/utils/format-date';
import type { Poll } from '@/types/poll.types';

interface PollCardProps {
  poll: Poll;
  /** Pass an index for staggered enter animations in PollGrid. */
  index?: number;
}

/**
 * Modern card with status badge, range, vote count and a "leading option"
 * preview. Whole card is a link to the detail page.
 */
export function PollCard({ poll, index = 0 }: PollCardProps) {
  const leading = poll.options
    .slice()
    .sort((a, b) => b.votes - a.votes)
    .at(0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card
        className={cn(
          'group relative h-full overflow-hidden border-border/70 bg-card/60 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5',
        )}
      >
        <Link
          href={ROUTES.poll(poll.id)}
          className="flex h-full flex-col gap-5 p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-start justify-between gap-3">
            <StatusBadge status={poll.status} compact />
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
          </div>

          <div className="space-y-2">
            <h3 className="text-balance text-lg font-semibold leading-tight tracking-tight">
              {poll.title}
            </h3>
            <p className="text-xs text-muted-foreground">
              Criada {formatRelativeTime(poll.created_at)}
            </p>
          </div>

          {leading && poll.totalVotes > 0 ? (
            <div className="rounded-md border border-border/60 bg-background/60 p-3">
              <p className="text-[0.7rem] font-medium uppercase tracking-wider text-muted-foreground">
                Liderando
              </p>
              <p className="mt-1 truncate text-sm font-medium">{leading.text}</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {leading.percentage.toFixed(0)}% · {leading.votes}{' '}
                {leading.votes === 1 ? 'voto' : 'votos'}
              </p>
            </div>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" aria-hidden />
              {poll.totalVotes} {poll.totalVotes === 1 ? 'voto' : 'votos'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden />
              {formatShortDate(poll.start_date)} – {formatShortDate(poll.end_date)}
            </span>
          </div>
        </Link>
      </Card>
    </motion.div>
  );
}
