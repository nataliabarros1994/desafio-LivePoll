'use client';

import { motion } from 'framer-motion';
import { Activity, ListChecks, Trophy, Users } from 'lucide-react';

import type { Poll } from '@/types/poll.types';

interface PollStatsProps {
  poll: Poll;
}

/**
 * Live counters at the top of the results panel.
 * Numbers animate via `key` swaps so realtime increments feel responsive.
 */
export function PollStats({ poll }: PollStatsProps) {
  const leader = poll.options.slice().sort((a, b) => b.votes - a.votes).at(0);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <StatCard icon={Users} label="Votos totais" value={poll.totalVotes} />
      <StatCard icon={ListChecks} label="Opções" value={poll.options.length} />
      <StatCard
        icon={leader && poll.totalVotes > 0 ? Trophy : Activity}
        label={leader && poll.totalVotes > 0 ? 'Liderando' : 'Status'}
        value={
          leader && poll.totalVotes > 0
            ? `${leader.text}`
            : poll.status === 'in_progress'
              ? 'Ao vivo'
              : poll.status === 'not_started'
                ? 'Em breve'
                : 'Encerrada'
        }
      />
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
}

function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-card/40 p-4">
      <span className="rounded-md bg-primary/10 p-2 text-primary">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <motion.p
          key={String(value)}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="truncate text-base font-semibold"
        >
          {value}
        </motion.p>
      </div>
    </div>
  );
}
