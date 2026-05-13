import { Loader2 } from 'lucide-react';

import { cn } from '@/lib/utils';

interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  'aria-label'?: string;
}

const SIZE: Record<NonNullable<SpinnerProps['size']>, string> = {
  xs: 'size-3',
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-9',
};

export function Spinner({ size = 'md', className, ...props }: SpinnerProps) {
  return (
    <Loader2
      className={cn('animate-spin text-muted-foreground', SIZE[size], className)}
      role="status"
      aria-label={props['aria-label'] ?? 'Carregando'}
    />
  );
}
