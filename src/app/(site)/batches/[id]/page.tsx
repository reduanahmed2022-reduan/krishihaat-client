import { Suspense } from 'react';

import { BatchDetails } from '@/components/batches/batch-details';
import { BatchDetailsSkeleton } from '@/components/shared/batch-details-skeleton';
import { FarmNotFound } from '@/components/shared/farm-not-found';
import { isObjectId } from '@/lib/object-id';

interface BatchDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function BatchDetailsPage({ params }: BatchDetailsPageProps) {
  const { id } = await params;

  if (!isObjectId(id)) {
    return (
      <FarmNotFound
        title="This harvest could not be found"
        description="That batch link is not valid. Explore the open harvests to find a real batch."
        showBatchesLink
      />
    );
  }

  return (
    <Suspense fallback={<BatchDetailsSkeleton />}>
      <BatchDetails id={id} />
    </Suspense>
  );
}
