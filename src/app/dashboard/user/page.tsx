'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Package, ShoppingBag, TrendingUp, Wallet } from 'lucide-react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { labelOrderStatus, labelPaymentStatus, orderTone, paymentTone, StatusPill } from '@/components/dashboard/status-pill';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { formatBdt, formatDate, formatKg } from '@/lib/format';

interface BuyerStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpentBdt: number;
}

interface Order {
  id: string;
  tranId: string;
  batchTitle: string;
  farmName: string;
  quantityKg: number;
  totalAmount: number;
  harvestDate: string;
  status: string;
  paymentStatus: string;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; stats: BuyerStats; recent: Order[] }
  | { status: 'error'; message: string };

export default function UserDashboardPage() {
  return (
    <DashboardShell title="Buyer overview" allowRoles={['user']}>
      <OverviewContent />
    </DashboardShell>
  );
}

function OverviewContent() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    Promise.all([
      authApiFetch<BuyerStats>('/api/orders/my/stats', { signal: controller.signal }),
      authApiFetch<Order[]>('/api/orders/my', { signal: controller.signal }),
    ])
      .then(([stats, orders]) => {
        if (controller.signal.aborted) return;
        setState({ status: 'ready', stats, recent: orders.slice(0, 3) });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
        const message =
          error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not load your dashboard.';
        setState({ status: 'error', message });
      });

    return () => controller.abort();
  }, [retry]);

  if (state.status === 'loading') {
    return <OverviewSkeleton />;
  }

  if (state.status === 'error') {
    return (
      <Card>
        <CardBody className="p-6">
          <h2 className="text-lg font-semibold text-brand-deep">Could not load dashboard</h2>
          <p className="mt-2 text-sm text-muted">{state.message}</p>
          <button type="button" onClick={() => setRetry((n) => n + 1)} className={buttonStyles({ className: 'mt-4' })}>
            Try again
          </button>
        </CardBody>
      </Card>
    );
  }

  const { stats, recent } = state;
  const hasOrders = stats.totalOrders > 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Total Orders" value={String(stats.totalOrders)} note="All orders placed by you" />
        <StatCard icon={Package} label="Active Orders" value={String(stats.activeOrders)} note="Confirmed and dispatched" />
        <StatCard
          icon={TrendingUp}
          label="Total Kg Purchased"
          value={formatKg(stats.totalKgPurchased)}
          note="Paid confirmed, dispatched, or delivered orders"
        />
        <StatCard
          icon={Wallet}
          label="Total Spent"
          value={formatBdt(stats.totalSpentBdt)}
          note="Paid confirmed, dispatched, or delivered orders"
        />
      </div>

      {!hasOrders ? (
        <Card>
          <CardBody className="p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-section-green text-brand-primary">
              <ShoppingBag className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-brand-deep">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              When you pre-order a harvest, your stats and order updates will appear here.
            </p>
            <Link href="/batches" prefetch={false} className={buttonStyles({ className: 'mt-5' })}>
              Browse harvests
            </Link>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardBody className="p-0">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-brand-deep">Recent orders</h2>
                <p className="mt-1 text-sm text-muted">Your latest pre-orders at a glance.</p>
              </div>
              <Link href="/dashboard/user/orders" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="divide-y divide-line">
              {recent.map((order) => (
                <div key={order.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{order.batchTitle}</p>
                    <p className="mt-1 text-sm text-muted">
                      {order.farmName} · {formatKg(order.quantityKg)} · {formatDate(order.harvestDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <StatusPill label={labelOrderStatus(order.status)} tone={orderTone(order.status)} />
                    <StatusPill label={labelPaymentStatus(order.paymentStatus)} tone={paymentTone(order.paymentStatus)} />
                    <span className="text-sm font-semibold tabular-nums text-brand-deep">{formatBdt(order.totalAmount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note }: { icon: typeof Package; label: string; value: string; note: string }) {
  return (
    <Card>
      <CardBody className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-brand-deep">{value}</p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-section-green text-brand-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3 text-xs text-muted">{note}</p>
      </CardBody>
    </Card>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-card border border-line bg-surface" />
    </div>
  );
}
