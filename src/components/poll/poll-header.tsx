'use client';

import { ArrowLeft, CalendarRange, Clock3 } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { CopyLinkButton } from '@/components/poll/copy-link-button';
import { StatusBadge } from '@/components/poll/status-badge';
import { ROUTES } from '@/constants/routes';
import { formatDateTime, formatRelativeTime } from '@/utils/format-date';
import type { Poll } from '@/types/poll.types';

interface PollHeaderProps {
  poll: Poll;
}

export function PollHeader({ poll }: PollHeaderProps) {
  return (
    <header className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
        <Link href={ROUTES.home}>
          <ArrowLeft className="size-4" />
          Voltar
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <StatusBadge status={poll.status} />
          <h1 className="max-w-3xl text-balance text-3xl font-semibold tracking-tight md:text-4xl">
            {poll.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Criada {formatRelativeTime(poll.created_at)}
          </p>
        </div>
        <CopyLinkButton pollId={poll.id} />
      </div>

      <dl className="grid gap-3 rounded-xl border border-border/70 bg-card/40 p-4 text-sm sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-primary/10 p-2 text-primary">
            <CalendarRange className="size-4" aria-hidden />
          </span>
          <div>
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">Início</dt>
            <dd className="font-medium">{formatDateTime(poll.start_date)}</dd>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-primary/10 p-2 text-primary">
            <Clock3 className="size-4" aria-hidden />
          </span>
          <div>
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">Término</dt>
            <dd className="font-medium">{formatDateTime(poll.end_date)}</dd>
          </div>
        </div>
      </dl>
    </header>
  );
}
