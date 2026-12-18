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
      <div className="relative max-w-lg overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-12 text-center shadow-soft sm:px-10">
        <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-harvest/10" aria-hidden="true" />
        <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-[2rem] bg-brand-fresh/10" aria-hidden="true" />
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-section-green text-brand-deep ring-8 ring-section-green/50">
          <Sprout className="h-10 w-10" aria-hidden="true" />
        </span>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">
          404 - Field not found
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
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
