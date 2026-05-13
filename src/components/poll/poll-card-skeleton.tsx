import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function PollCardSkeleton() {
  return (
    <Card className="h-full overflow-hidden border-border/70 bg-card/60 p-5">
      <div className="flex h-full flex-col gap-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-4 w-4 rounded" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-3 w-32" />
        </div>
        <div className="rounded-md border border-border/60 bg-background/60 p-3">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-4 w-40" />
          <Skeleton className="mt-1 h-3 w-24" />
        </div>
        <div className="mt-auto flex gap-4">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
    </Card>
  );
}
