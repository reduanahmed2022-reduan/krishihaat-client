import type { Metadata } from 'next';
import { Suspense } from 'react';

import { BatchesBrowser } from '@/components/batches/batches-browser';
import { BatchGridSkeleton } from '@/components/shared/batch-grid-skeleton';
import { PageHeading } from '@/components/shared/page-heading';

export const metadata: Metadata = {
  title: 'Harvest Batches',
  description: 'Search, filter and compare open harvest batches from verified farmer groups.',
};

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="public-container section-spacing">
          <PageHeading
            eyebrow="Harvest marketplace"
            title="Harvest Batches"
            description="Search real open batches from verified farmer groups. Every filter and sort runs on the server."
          />
          <div className="mt-8">
            <BatchGridSkeleton count={9} />
          </div>
        </div>
      }
    >
      <BatchesBrowser />
    </Suspense>
  );
}
