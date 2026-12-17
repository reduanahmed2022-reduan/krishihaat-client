import { BatchCardSkeleton } from '@/components/shared/batch-card-skeleton';
import { cn } from '@/lib/utils';

interface BatchGridSkeletonProps {
  count?: number;
  className?: string;
}

export function BatchGridSkeleton({ count = 9, className }: BatchGridSkeletonProps) {
  return (
    <div
      className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3', className)}
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Loading harvest batches</span>
      {Array.from({ length: count }, (_, index) => (
        <BatchCardSkeleton key={index} />
      ))}
    </div>
  );
}
