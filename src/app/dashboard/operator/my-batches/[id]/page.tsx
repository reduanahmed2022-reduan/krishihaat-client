'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { StatusPill, labelOrderStatus, labelPaymentStatus, orderTone, paymentTone } from '@/components/dashboard/status-pill';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { formatBdt, formatKg } from '@/lib/format';

interface Batch { id: string; title: string; cropName: string; district: string; totalKg: number; availableKg: number; }
interface Summary { totalOrders: number; totalKgSold: number; kgLeft: number; revenueBdt: number; }
interface OrderRow { id: string; buyerName: string; buyerPhone: string; deliveryDistrict: string; deliveryAddress: string; quantityKg: number; totalAmount: number; status: string; paymentStatus: string; }
interface Payload { batch: Batch; summary: Summary; orders: OrderRow[]; }
type LoadState = { status:'loading' } | { status:'ready'; data: Payload } | { status:'error'; message:string; code?:number };

export default function BatchOrdersPage() {
  return <DashboardShell title="Batch orders" allowRoles={['operator']}><BatchOrdersContent /></DashboardShell>;
}

function BatchOrdersContent() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    authApiFetch<Payload>(`/api/batches/${id}/orders`, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setState({ status: 'ready', data }); })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
        const code = error instanceof ApiRequestError ? error.status : undefined;
        const message = error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not load batch orders.';
        setState({ status: 'error', message, code });
      });
    return () => controller.abort();
  }, [id, retry]);

  if (state.status === 'loading') {
    return <div className="space-y-4" aria-hidden="true"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="h-28 animate-pulse rounded-card border border-line bg-surface" />)}</div><div className="h-56 animate-pulse rounded-card border border-line bg-surface" /></div>;
  }

  if (state.status === 'error') {
    const title = state.code === 403 ? 'You cannot view this batch' : state.code === 404 ? 'Batch not found' : 'Could not load batch orders';
    return <Card><CardBody className="p-6"><h2 className="text-lg font-semibold text-brand-deep">{title}</h2><p className="mt-2 text-sm text-muted">{state.message}</p><div className="mt-4 flex gap-3"><button type="button" onClick={()=>setRetry(n=>n+1)} className={buttonStyles()}>Try again</button><Link href="/dashboard/operator/my-batches" prefetch={false} className={buttonStyles({variant:'secondary'})}>Back to My Batches</Link></div></CardBody></Card>;
  }

  const { batch, summary, orders } = state.data;
  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [o.buyerName,o.buyerPhone,o.deliveryDistrict,o.deliveryAddress,o.status,o.paymentStatus,batch.title].some((v)=>String(v||'').toLowerCase().includes(q));
  });
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">{batch.cropName} · {batch.district}</p>
          <h2 className="mt-1 text-xl font-semibold text-brand-deep">{batch.title}</h2>
        </div>
        <Link href="/dashboard/operator/my-batches" prefetch={false} className={buttonStyles({variant:'secondary', size:'sm'})}>Back to My Batches</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total orders" value={String(summary.totalOrders)} />
        <SummaryCard label="Total kg sold" value={formatKg(summary.totalKgSold)} />
        <SummaryCard label="Kg left" value={formatKg(summary.kgLeft)} />
        <SummaryCard label="Revenue" value={formatBdt(summary.revenueBdt)} />
      </div>

      <Card>
        <CardBody className="p-4 sm:p-5">
          <label htmlFor="batch-orders-search" className="text-sm font-medium text-ink">Search orders</label>
          <p className="mt-1 text-xs text-muted">Search by buyer name, phone, district, order status, or payment status.</p>
          <div className="mt-2 flex gap-2">
            <input id="batch-orders-search" type="search" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search batch orders..." className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" />
            {search ? <button type="button" onClick={()=>setSearch('')} className={buttonStyles({variant:'secondary', size:'sm'})}>Clear</button> : null}
          </div>
        </CardBody>
      </Card>

      {filtered.length === 0 ? (
        <Card><CardBody className="p-8 text-center"><h3 className="text-lg font-semibold text-brand-deep">{search.trim() ? 'No orders match your search' : 'No orders for this batch yet'}</h3><p className="mt-2 text-sm text-muted">{search.trim() ? 'Try a different search term or clear the search.' : 'Buyer orders will appear here after checkout.'}</p>{search.trim() ? <button type="button" onClick={()=>setSearch('')} className={buttonStyles({variant:'secondary', className:'mt-4'})}>Clear search</button> : null}</CardBody></Card>
      ) : (
        <Card>
          <CardBody className="p-0">
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-cream text-xs uppercase tracking-wide text-muted"><tr><th className="px-5 py-3 font-semibold">Buyer</th><th className="px-5 py-3 font-semibold">Phone</th><th className="px-5 py-3 font-semibold">Delivery</th><th className="px-5 py-3 font-semibold">Kg</th><th className="px-5 py-3 font-semibold">Amount</th><th className="px-5 py-3 font-semibold">Order status</th><th className="px-5 py-3 font-semibold">Payment</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((o) => (
                    <tr key={o.id} className="align-top">
                      <td className="px-5 py-4 font-medium text-ink">{o.buyerName}</td>
                      <td className="px-5 py-4 text-muted">{o.buyerPhone}</td>
                      <td className="px-5 py-4 text-muted"><p>{o.deliveryDistrict}</p><p className="mt-1 text-xs">{o.deliveryAddress}</p></td>
                      <td className="px-5 py-4 text-ink">{formatKg(o.quantityKg)}</td>
                      <td className="px-5 py-4 font-medium text-ink">{formatBdt(o.totalAmount)}</td>
                      <td className="px-5 py-4"><StatusPill label={labelOrderStatus(o.status)} tone={orderTone(o.status)} /></td>
                      <td className="px-5 py-4"><StatusPill label={labelPaymentStatus(o.paymentStatus)} tone={paymentTone(o.paymentStatus)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-line lg:hidden">
              {filtered.map((o) => (
                <div key={o.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3"><div><p className="font-medium text-ink">{o.buyerName}</p><p className="text-sm text-muted">{o.buyerPhone}</p></div><div className="flex flex-wrap gap-2 justify-end"><StatusPill label={labelOrderStatus(o.status)} tone={orderTone(o.status)} /><StatusPill label={labelPaymentStatus(o.paymentStatus)} tone={paymentTone(o.paymentStatus)} /></div></div>
                  <dl className="grid grid-cols-2 gap-2 text-sm"><div><dt className="text-xs text-muted">District</dt><dd className="text-ink">{o.deliveryDistrict}</dd></div><div><dt className="text-xs text-muted">Kg / Amount</dt><dd className="text-ink">{formatKg(o.quantityKg)} · {formatBdt(o.totalAmount)}</dd></div><div className="col-span-2"><dt className="text-xs text-muted">Address</dt><dd className="text-ink break-words">{o.deliveryAddress}</dd></div></dl>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return <Card><CardBody className="p-5"><p className="text-sm font-medium text-muted">{label}</p><p className="mt-2 text-2xl font-bold tabular-nums text-brand-deep">{value}</p></CardBody></Card>;
}
