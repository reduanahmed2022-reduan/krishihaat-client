'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { labelOrderStatus, labelPaymentStatus, orderTone, paymentTone, StatusPill } from '@/components/dashboard/status-pill';
import { BatchImage } from '@/components/shared/batch-image';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { formatBdt, formatDate, formatKg } from '@/lib/format';

interface Order {
  id: string;
  tranId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  quantityKg: number;
  pricePerKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

type LoadState = { status: 'loading' } | { status: 'ready'; orders: Order[] } | { status: 'error'; message: string };

function MyOrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selected = searchParams.get('status') || 'all';
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    const statusQ = selected !== 'all' ? `?status=${encodeURIComponent(selected)}` : '';

    authApiFetch<Order[]>(`/api/operator/orders${statusQ}`, { signal: controller.signal })
      .then((orders) => {
        if (!controller.signal.aborted) setState({ status: 'ready', orders });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
        const message = error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not load orders.';
        setState({ status: 'error', message });
      });

    return () => controller.abort();
  }, [retry, selected]);

  function onFilterChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') params.delete('status');
    else params.set('status', value);
    const qs = params.toString();
    router.replace(qs ? `/dashboard/operator/orders?${qs}` : '/dashboard/operator/orders');
  }

  const filtered = useMemo(() => {
    if (state.status !== 'ready') return [];
    const q = search.trim().toLowerCase();
    if (!q) return state.orders;
    return state.orders.filter((o) =>
      [o.batchTitle, o.cropName, o.buyerName, o.status, o.paymentStatus, o.tranId].some((v) =>
        String(v).toLowerCase().includes(q),
      ),
    );
  }, [search, state]);

  return (
    <div className="space-y-5">
      <Card>
        <CardBody className="p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_220px]">
            <div>
              <label htmlFor="order-search" className="text-sm font-medium text-ink">Search orders</label>
              <p className="mt-1 text-xs text-muted">Search by order ID, batch name and customer.</p>
              <div className="mt-2 flex gap-2">
                <input
                  id="order-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search orders..."
                  className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink"
                />
                {search ? (
                  <button type="button" onClick={() => setSearch('')} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
                    Clear
                  </button>
                ) : null}
              </div>
            </div>
            <div>
              <label htmlFor="order-status-filter" className="text-sm font-medium text-ink">Filter by status</label>
              <p className="mt-1 text-xs text-muted">Orders from your batches only.</p>
              <select
                id="order-status-filter"
                value={selected}
                onChange={(e) => onFilterChange(e.target.value)}
                className="mt-2 w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </CardBody>
      </Card>

      {state.status === 'loading' ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-card border border-line bg-surface" />)}
        </div>
      ) : state.status === 'error' ? (
        <Card>
          <CardBody className="p-6">
            <h2 className="text-lg font-semibold text-brand-deep">Could not load orders</h2>
            <p className="mt-2 text-sm text-muted">{state.message}</p>
            <button type="button" onClick={() => setRetry((n) => n + 1)} className={buttonStyles({ className: 'mt-4' })}>
              Try again
            </button>
          </CardBody>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardBody className="p-8 text-center">
            <h2 className="text-xl font-semibold text-brand-deep">{search.trim() ? 'No orders match your search' : selected === 'all' ? 'No orders yet' : 'No orders match this filter'}</h2>
            <p className="mt-2 text-sm text-muted">
              {search.trim() ? 'Try a different search term or clear the search.' : selected === 'all' ? 'Your pre-orders will appear here after checkout.' : 'Try another status or clear the filter.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {search.trim() ? (
                <button type="button" onClick={() => setSearch('')} className={buttonStyles({ variant: 'secondary' })}>Clear search</button>
              ) : null}
              {selected !== 'all' ? (
                <button type="button" onClick={() => onFilterChange('all')} className={buttonStyles({ variant: 'secondary' })}>
                  Clear filter
                </button>
              ) : null}
              <Link href="/dashboard/operator" prefetch={false} className={buttonStyles()}>
                Overview
              </Link>
            </div>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardBody className="p-0">
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Batch</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Kg</th>
                    <th className="px-5 py-3 font-semibold">Total</th>
                    <th className="px-5 py-3 font-semibold">Harvest date</th>
                    <th className="px-5 py-3 font-semibold">Order status</th>
                    <th className="px-5 py-3 font-semibold">Payment</th>
                    <th className="px-5 py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((order) => (
                    <tr key={order.id} className="align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <BatchImage src={order.image} alt={order.batchTitle} className="h-12 w-12 shrink-0 rounded-control" />
                          <div className="min-w-0">
                            <p className="font-medium text-ink">{order.batchTitle}</p>
                            <p className="text-xs text-muted">{order.cropName}</p>
                            <OrderNotice status={order.status} paymentStatus={order.paymentStatus} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-muted">{order.buyerName}</td>
                      <td className="px-5 py-4 tabular-nums text-ink">{formatKg(order.quantityKg)}</td>
                      <td className="px-5 py-4 tabular-nums font-medium text-ink">{formatBdt(order.totalAmount)}</td>
                      <td className="px-5 py-4 text-muted">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-4"><StatusPill label={labelOrderStatus(order.status)} tone={orderTone(order.status)} /></td>
                      <td className="px-5 py-4"><StatusPill label={labelPaymentStatus(order.paymentStatus)} tone={paymentTone(order.paymentStatus)} /></td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/dashboard/operator/orders/details?tranId=${encodeURIComponent(order.tranId)}`}
                          prefetch={false}
                          className={buttonStyles({ variant: 'ghost', className: 'text-sm' })}
                        >
                          View details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-line md:hidden">
              {filtered.map((order) => (
                <div key={order.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <BatchImage src={order.image} alt={order.batchTitle} className="h-16 w-16 shrink-0 rounded-control" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink">{order.batchTitle}</p>
                      <p className="text-xs text-muted">{order.cropName} · {order.buyerName}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <StatusPill label={labelOrderStatus(order.status)} tone={orderTone(order.status)} />
                        <StatusPill label={labelPaymentStatus(order.paymentStatus)} tone={paymentTone(order.paymentStatus)} />
                      </div>
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div><dt className="text-xs text-muted">Kg</dt><dd className="font-medium text-ink">{formatKg(order.quantityKg)}</dd></div>
                    <div><dt className="text-xs text-muted">Total</dt><dd className="font-medium text-ink">{formatBdt(order.totalAmount)}</dd></div>
                    <div><dt className="text-xs text-muted">Harvest date</dt><dd className="text-ink">{formatDate(order.createdAt)}</dd></div>
                  </dl>
                  <OrderNotice status={order.status} paymentStatus={order.paymentStatus} />
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function OrderNotice({ status, paymentStatus }: { status: string; paymentStatus: string }) {
  if (paymentStatus === 'refund_pending') {
    return <p className="mt-2 rounded-control bg-amber/10 px-3 py-2 text-xs text-amber-800">Refund pending: payment was validated but stock could not be reserved.</p>;
  }
  if (status === 'failed' || status === 'cancelled') {
    return <p className="mt-2 rounded-control bg-danger/5 px-3 py-2 text-xs text-danger">This order was not confirmed. {status === 'cancelled' ? 'It was cancelled.' : 'Payment did not complete.'}</p>;
  }
  return null;
}

export default function OperatorOrdersPage() {
  return (
    <DashboardShell title="Operator orders" allowRoles={['operator']}>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-card border border-line bg-surface" />}>
        <MyOrdersContent />
      </Suspense>
    </DashboardShell>
  );
}