import Link from 'next/link';
import { Sprout } from 'lucide-react';

import { buttonStyles } from '@/components/ui/button';

interface FarmNotFoundProps {
  title?: string;
  description?: string;
  showBatchesLink?: boolean;
}

export function FarmNotFound({
  title = 'This path has not been planted yet',
  description = 'The page you are looking for is unavailable. Head back to the farm gate and continue from there.',
  showBatchesLink = false,
}: FarmNotFoundProps) {
  return (
    <section className="public-container flex min-h-[60vh] items-center justify-center py-16">
      <div className="max-w-lg space-y-5 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-section-green text-brand-deep ring-8 ring-section-green/50">
          <Sprout className="h-10 w-10" aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-primary">
          404 - Field not found
        </p>
        <h1 className="text-3xl font-bold text-brand-deep sm:text-4xl">{title}</h1>
        <p className="leading-relaxed text-muted">{description}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" prefetch={false} className={buttonStyles({})}>
            Back to Home
          </Link>
          {showBatchesLink && (
            <Link
              href="/batches"
              prefetch={false}
              className={buttonStyles({ variant: 'secondary' })}
            >
              Browse Harvest Batches
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
