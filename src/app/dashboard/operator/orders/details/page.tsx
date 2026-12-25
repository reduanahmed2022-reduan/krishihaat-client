'use client';

import { Suspense } from 'react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import OrderDetailsContent from '@/app/dashboard/operator/orders/details/order-details-content';
import { buttonStyles } from '@/components/ui/button';

export default function OperatorOrderDetailsPage() {
  return (
    <DashboardShell title="Order details" allowRoles={['operator']}>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-card border border-line bg-surface" aria-hidden="true" />}>
        <OrderDetailsContent />
      </Suspense>
    </DashboardShell>
  );
}