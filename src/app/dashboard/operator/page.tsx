'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AlertTriangle, Leaf, Package, Scale, Wallet } from 'lucide-react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { StatusPill, orderTone } from '@/components/dashboard/status-pill';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { formatBdt, formatDate, formatKg } from '@/lib/format';

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenueBdt: number;
  pendingOrders?: number;
  availableKg?: number;
}

interface Batch {
  id: string;
  title: string;
  cropName: string;
  status: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; stats: OperatorStats; recent: Batch[] }
  | { status: 'error'; message: string };

function soldKg(batch: Batch): number {
  const sold = batch.totalKg - batch.availableKg;
  return sold < 0 ? 0 : sold;
}

export default function OperatorDashboardPage() {
  return (
    <DashboardShell title="Operator overview" allowRoles={['operator']}>
      <OverviewContent />
    </DashboardShell>
  );
}

function OverviewContent() {
  const { user } = useAuth();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    Promise.all([
      authApiFetch<OperatorStats>('/api/operator/stats', { signal: controller.signal }),
      authApiFetch<Batch[]>('/api/batches/my', { signal: controller.signal }),
    ])
      .then(([stats, batches]) => {
        if (controller.signal.aborted) return;
        setState({ status: 'ready', stats, recent: batches.slice(0, 4) });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
        const message = error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not load operator dashboard.';
        setState({ status: 'error', message });
      });
    return () => controller.abort();
  }, [retry]);

  const isVerified = user?.isVerified === true;

  return (
    <div className="space-y-6">
      {!isVerified ? (
        <div className="rounded-card border border-amber-200 bg-amber-50 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-amber-900">Verification pending</p>
              <p className="mt-1 text-sm text-amber-800">Your operator account is not verified yet. You can view your dashboard, but Add Batch and batch management actions are locked until an admin verifies your account.</p>
            </div>
          </div>
        </div>
      ) : null}

      {state.status === 'loading' ? (
        <div className="space-y-6" aria-hidden="true">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0,1,2,3].map((i)=><div key={i} className="h-32 animate-pulse rounded-card border border-line bg-surface" />)}</div>
          <div className="h-56 animate-pulse rounded-card border border-line bg-surface" />
        </div>
      ) : state.status === 'error' ? (
        <Card><CardBody className="p-6"><h2 className="text-lg font-semibold text-brand-deep">Could not load dashboard</h2><p className="mt-2 text-sm text-muted">{state.message}</p><button type="button" onClick={()=>setRetry(n=>n+1)} className={buttonStyles({className:'mt-4'})}>Try again</button></CardBody></Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard icon={Package} label="Total Batches" value={String(state.stats.totalBatches)} note="All batches you created" />
            <StatCard icon={Leaf} label="Open Batches" value={String(state.stats.openBatches)} note="Currently accepting pre-orders" />
            <StatCard icon={Package} label="Pending Orders" value={String(state.stats.pendingOrders ?? 0)} note="Orders waiting for confirmation/payment flow" />
            <StatCard icon={Scale} label="Available Kg" value={formatKg(state.stats.availableKg ?? 0)} note="Current stock available across batches" />
            <StatCard icon={Scale} label="Total Kg Sold" value={formatKg(state.stats.totalKgSold)} note="Paid confirmed/dispatched/delivered orders" />
            <StatCard icon={Wallet} label="Total Revenue" value={formatBdt(state.stats.totalRevenueBdt)} note="Valid payments for your batches" />
          </div>

          {state.recent.length === 0 ? (
            <Card><CardBody className="p-8 text-center"><h2 className="text-xl font-semibold text-brand-deep">No batches yet</h2><p className="mt-2 text-sm text-muted">Create your first harvest batch when your account is verified.</p><Link href="/dashboard/operator/add-batch" prefetch={false} className={buttonStyles({className:'mt-5'})}>Add batch</Link></CardBody></Card>
          ) : (
            <Card>
              <CardBody className="p-0">
                <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
                  <div><h2 className="text-lg font-semibold text-brand-deep">Recent batches</h2><p className="mt-1 text-sm text-muted">Your latest batch listings.</p></div>
                  <Link href="/dashboard/operator/my-batches" prefetch={false} className={buttonStyles({variant:'ghost',size:'sm'})}>View all</Link>
                </div>
                <div className="divide-y divide-line">
                  {state.recent.map((batch) => (
                    <div key={batch.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{batch.title}</p>
                        <p className="mt-1 text-sm text-muted">{batch.cropName} · {formatDate(batch.harvestDate)} · Sold {formatKg(soldKg(batch))} / {formatKg(batch.totalKg)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill label={batch.status.charAt(0).toUpperCase() + batch.status.slice(1)} tone={orderTone(batch.status)} />
                        <span className="text-sm font-semibold text-brand-deep">{formatBdt(batch.pricePerKg)}/kg</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note }: { icon: typeof Package; label: string; value: string; note: string }) {
  return (
    <Card><CardBody className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-muted">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums text-brand-deep">{value}</p></div><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-section-green text-brand-primary"><Icon className="h-5 w-5" aria-hidden="true" /></div></div><p className="mt-3 text-xs text-muted">{note}</p></CardBody></Card>
  );
}
