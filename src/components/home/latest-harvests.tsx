'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Sprout } from 'lucide-react';

import { BatchCard } from '@/components/batches/batch-card';
import { BatchGridSkeleton } from '@/components/shared/batch-grid-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { buttonStyles } from '@/components/ui/button';
import { fetchLatestAvailableBatches } from '@/lib/public-api';
import type { Batch } from '@/types/public';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; batches: Batch[] }
  | { status: 'error'; message: string };

export function LatestHarvests() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    fetchLatestAvailableBatches({ signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setState({ status: 'ready', batches: data });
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
    <section className="public-container section-spacing">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">
            Fresh from the field
          </p>
          <h2 className="text-3xl font-bold text-brand-deep sm:text-4xl">Open Harvest Batches</h2>
          <p className="text-muted">
            The six newest available harvests from verified farmer groups, ready for you to explore.
          </p>
        </div>
        <Link
          href="/batches"
          prefetch={false}
          className={buttonStyles({ variant: 'secondary', className: 'self-start sm:self-auto' })}
        >
          View All Harvests
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {state.status === 'loading' && <BatchGridSkeleton count={6} />}

      {state.status === 'error' && (
        <ErrorState message={state.message} onRetry={() => setRetryCount((count) => count + 1)} />
      )}

      {state.status === 'ready' && state.batches.length === 0 && (
        <EmptyState
          icon={Sprout}
          title="No open harvests right now"
          description="Farmers are preparing the next harvest. Browse again soon or explore all available batches."
          action={
            <Link href="/batches" prefetch={false} className={buttonStyles({})}>
              Browse Harvest Batches
            </Link>
          }
        />
      )}

      {state.status === 'ready' && state.batches.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {state.batches.map((batch) => (
            <BatchCard key={batch.id} batch={batch} />
          ))}
        </div>
      )}
    </section>
  );
}
