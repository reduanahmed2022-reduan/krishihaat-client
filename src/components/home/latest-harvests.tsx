'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sprout } from 'lucide-react';

import { BatchCard } from '@/components/batches/batch-card';
import { BatchGridSkeleton } from '@/components/shared/batch-grid-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { buttonStyles } from '@/components/ui/button';
import { fetchBatches } from '@/lib/public-api';
import type { Batch } from '@/types/public';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; batches: Batch[] }
  | { status: 'error'; message: string };

const HOME_BATCH_LIMIT = 24;

export function LatestHarvests() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    fetchBatches({ available: 'true', sort: 'newest', group: 'homepage', limit: HOME_BATCH_LIMIT }, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setState({ status: 'ready', batches: data.slice(0, HOME_BATCH_LIMIT) });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
          return;
        }
        setState({
          status: 'error',
          message: 'We could not load the latest harvests. Please try again.',
        });
      });

    return () => controller.abort();
  }, [retryCount]);

  return (
    <section className="relative mx-auto w-full max-w-[1280px] overflow-hidden bg-cream pb-12 pt-6 sm:pb-16 sm:pt-8 lg:pb-24 lg:pt-10">
      <div className="public-container relative">
        <div className="mb-10 flex flex-col gap-5 border-b border-line/70 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">
              Fresh from the field
            </p>
            <h2 className="font-display text-3xl font-semibold text-brand-deep sm:text-4xl">Latest Harvests</h2>
            <p className="max-w-xl text-base leading-relaxed text-muted">
              Real open batches from verified farmer groups, ready for pre-order by kilogram.
            </p>
          </div>
          <Link
            href="/batches"
            prefetch={false}
            className={buttonStyles({ variant: 'secondary', className: 'self-start sm:self-auto' })}
          >
            View All Harvests
          </Link>
        </div>

        {state.status === 'loading' && (<BatchGridSkeleton count={24} className="grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6" />)}

        {state.status === 'error' && (
          <ErrorState message={state.message} onRetry={() => setRetryCount((count) => count + 1)} />
        )}

        {state.status === 'ready' && state.batches.length === 0 && (
          <EmptyState
            icon={Sprout}
            title="No open harvests right now"
            description="New harvest batches will appear here when farmer groups list them. You can also browse the full harvest page."
            action={
              <Link href="/batches" prefetch={false} className={buttonStyles({})}>
                Browse Harvest Batches
              </Link>
            }
          />
        )}

        {state.status === 'ready' && state.batches.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6">
            {state.batches.map((batch) => (
              <BatchCard key={batch.id} batch={batch} compact />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

