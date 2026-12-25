import type { Metadata } from 'next';
import { Suspense } from 'react';

import { BatchesBrowser } from '@/components/batches/batches-browser';
import { BatchGridSkeleton } from '@/components/shared/batch-grid-skeleton';

export const metadata: Metadata = {
  title: 'Harvest Batches',
  description: 'Search, filter and compare open harvest batches from verified farmer groups.',
};

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="public-container section-spacing">
          <div className="h-[420px] animate-pulse rounded-[2rem] border border-line bg-section-green/30" aria-hidden="true" />
          <div className="mt-8">
            <BatchGridSkeleton count={24} className="grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6" />
          </div>
        </div>
      }
    >
      <BatchesBrowser group="harvest" />
    </Suspense>
  );
}


