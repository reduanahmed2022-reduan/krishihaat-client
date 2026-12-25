import type { Metadata } from 'next';

import { BatchDetailsClient } from '@/components/batches/batch-details-client';

interface BatchDetailsPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Batch Details',
  description: 'View detailed information about a harvest batch',
};

export default async function BatchDetailsPage({ params }: BatchDetailsPageProps) {
  const { id } = await params;

  return <BatchDetailsClient id={id} />;
}
