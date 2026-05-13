'use client';

import { Plus, Vote } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { APP_NAME } from '@/constants/config';
import { ROUTES } from '@/constants/routes';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-3">
        <Link
          href={ROUTES.home}
          className="group inline-flex items-center gap-2 text-base font-semibold tracking-tight"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
            <Vote className="size-4" aria-hidden />
          </span>
          {APP_NAME}
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Button asChild size="sm" className="gap-1.5">
            <Link href={ROUTES.newPoll}>
              <Plus className="size-4" />
              <span className="hidden sm:inline">Nova enquete</span>
              <span className="sm:hidden">Nova</span>
            </Link>
          </Button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
