import type { BatchStatus } from '@/lib/constants';
import { getBatchAvailability } from '@/lib/batch-status';
import { cn } from '@/lib/utils';
import type { Batch } from '@/types/public';

interface StatusBadgeProps {
  batch: Pick<Batch, 'status' | 'availableKg' | 'harvestDate'>;
  className?: string;
}

const closedStyles: Record<BatchStatus, string> = {
  open: 'bg-brand-primary/10 text-brand-deep ring-brand-primary/20',
  dispatched: 'bg-info/10 text-info ring-info/25',
  delivered: 'bg-section-green text-brand-deep ring-line',
  cancelled: 'bg-danger/10 text-danger ring-danger/25',
};

export function StatusBadge({ batch, className }: StatusBadgeProps) {
  const availability = getBatchAvailability(batch);

  const stateStyles =
    availability.state === 'sold-out'
      ? 'bg-danger text-white ring-danger/40'
      : availability.state === 'past-harvest'
        ? 'bg-warning/15 text-warning ring-warning/30'
        : availability.state === 'closed'
          ? closedStyles[batch.status]
          : 'bg-brand-primary text-white ring-brand-primary/30';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset',
        stateStyles,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {availability.label}
    </span>
  );
}
