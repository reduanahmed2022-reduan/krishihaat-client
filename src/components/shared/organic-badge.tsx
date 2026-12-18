import { Leaf } from 'lucide-react';

import { cn } from '@/lib/utils';

export function OrganicBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-brand-deep px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white shadow-sm ring-1 ring-white/15',
        className,
      )}
    >
      <Leaf className="h-3 w-3 text-harvest" aria-hidden="true" />
      Organic
    </span>
  );
}
