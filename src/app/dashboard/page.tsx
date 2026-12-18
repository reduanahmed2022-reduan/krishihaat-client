'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/components/providers/auth-provider';

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, isPending } = useAuth();

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace('/login?next=%2Fdashboard');
      return;
    }

    if (user.role === 'user') {
      router.replace('/dashboard/user');
      return;
    }

    if (user.role === 'operator') {
      router.replace('/dashboard/operator');
      return;
    }

    router.replace('/dashboard/profile');
  }, [isPending, router, user]);

  return (
    <div className="min-h-screen bg-cream">
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-card border border-line bg-surface p-8 text-center shadow-soft">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-section-green border-t-brand-primary" aria-hidden="true" />
          <p className="mt-4 text-sm font-medium text-brand-deep">Opening your dashboard...</p>
          <p className="mt-1 text-sm text-muted">Please wait while we restore your session.</p>
        </div>
      </div>
    </div>
  );
}
