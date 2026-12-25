'use client';

import { Suspense } from 'react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import UserOrderDetailsContent from '@/app/dashboard/user/orders/details/user-order-details-content';
import { buttonStyles } from '@/components/ui/button';

export default function OrderDetailPage() {
  return (
    <DashboardShell title="My orders" allowRoles={['user']}>
      <Suspense fallback={<div className="min-h-screen bg-surface/95 p-8 sm:p-6 lg:p-8 flex items-center justify-center" aria-hidden="true" />}>
        <UserOrderDetailsContent />
      </Suspense>
    </DashboardShell>
  );
}