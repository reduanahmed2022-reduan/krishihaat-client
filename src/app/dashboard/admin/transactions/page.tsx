'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authClient } from '@/lib/auth-client';
import { formatBdt, formatDateTime } from '@/lib/format';

type Status = 'VALID' | 'FAILED' | 'CANCELLED';
interface AdminPayment { id: string; tranId: string; buyerEmail: string; operatorEmail: string; cropName: string; batchTitle: string; amount: number; cardType: string; status: string; createdAt: string | null; }
const STATUS_OPTIONS: Array<{ value: '' | Status; label: string }> = [
  { value: '', label: 'All' }, { value: 'VALID', label: 'VALID' }, { value: 'FAILED', label: 'FAILED' }, { value: 'CANCELLED', label: 'CANCELLED' },
];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

function statusBadge(status: string) {
  const styles: Record<string, string> = { VALID: 'bg-green-100 text-green-800', FAILED: 'bg-red-100 text-red-800', CANCELLED: 'bg-amber-100 text-amber-800' };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] ?? 'bg-slate-100 text-slate-700'}`}>{status || 'Unknown'}</span>;
}

async function fetchPayments(statusFilter: '' | Status): Promise<{ data: AdminPayment[]; totalValidRevenue: number }> {
  const { data: tokenData, error } = await authClient.$fetch<{ token: string }>('/token');
  if (error || !tokenData?.token) throw new Error('Your session has expired. Please log in again.');
  const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
  const res = await fetch(`${API_BASE_URL}/api/admin/payments${qs}`, { headers: { Authorization: `Bearer ${tokenData.token}` } });
  const payload = (await res.json().catch(() => null)) as { success?: boolean; data?: AdminPayment[]; totalValidRevenue?: number; message?: string } | null;
  if (!res.ok || !payload?.success) throw new Error(payload?.message ?? 'Could not load transactions.');
  return { data: Array.isArray(payload.data) ? payload.data : [], totalValidRevenue: typeof payload.totalValidRevenue === 'number' ? payload.totalValidRevenue : 0 };
}

function TransactionsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const raw = searchParams.get('status');
  const statusFilter: '' | Status = raw === 'VALID' || raw === 'FAILED' || raw === 'CANCELLED' ? raw : '';
  const [rows, setRows] = useState<AdminPayment[]>([]);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const result = await fetchPayments(statusFilter);
      setRows(result.data);
      setTotalValidRevenue(result.totalValidRevenue);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load transactions.'); }
    finally { setLoading(false); }
  }, [statusFilter]);
  useEffect(() => { void load(); }, [load]);

  const setStatus = (value: '' | Status) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set('status', value); else params.delete('status');
    const q = params.toString();
    router.replace(q ? `${pathname}?${q}` : pathname);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((p) => [p.tranId,p.buyerEmail,p.operatorEmail,p.cropName,p.batchTitle,p.status,p.cardType,String(p.amount)].some((v) => String(v||'').toLowerCase().includes(q)));
  }, [rows, search]);

  return (
    <DashboardShell title="Transactions" allowRoles={['admin']}>
      <div className="mb-5 grid gap-4 lg:grid-cols-[1fr_220px] lg:items-end">
        <div>
          <p className="text-sm text-muted">Payment records for all orders.</p>
          <p className="mt-2 text-sm font-medium text-brand-deep">Total valid revenue (server): <span className="text-base font-bold">{formatBdt(totalValidRevenue)}</span></p>
          <label className="mt-3 block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Search transactions</span>
            <div className="flex gap-2">
              <input type="search" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search transaction, buyer, operator, batch..." className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" />
              {search ? <button type="button" onClick={()=>setSearch('')} className={buttonStyles({variant:'secondary', size:'sm'})}>Clear</button> : null}
            </div>
          </label>
        </div>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink">Filter by status</span>
          <select value={statusFilter} onChange={(e) => setStatus(e.target.value as '' | Status)} className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink">
            {STATUS_OPTIONS.map((o) => <option key={o.label} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>

      {error ? <Card className="mb-6 border-danger/20 bg-danger/5"><CardBody className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-danger">{error}</p><Button variant="secondary" onClick={() => void load()}>Try again</Button></CardBody></Card> : null}

      <Card><CardBody className="p-0">
        {loading ? <div className="space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-control bg-cream" />)}</div>
        : filtered.length === 0 ? <div className="p-8 text-center"><p className="text-base font-semibold text-brand-deep">{search.trim() || statusFilter ? 'No transactions match your search or filter' : 'No transactions found'}</p><p className="mt-2 text-sm text-muted">Try a different search term or clear filters.</p><div className="mt-4 flex flex-wrap justify-center gap-2">{search.trim() ? <Button variant="secondary" onClick={() => setSearch('')}>Clear search</Button> : null}{statusFilter ? <Button variant="secondary" onClick={() => setStatus('')}>Clear filter</Button> : null}</div></div>
        : (<>
          <div className="hidden overflow-x-auto xl:block">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-cream/70 text-muted"><tr>
                <th className="px-4 py-3 font-medium">Transaction ID</th><th className="px-4 py-3 font-medium">Buyer</th><th className="px-4 py-3 font-medium">Operator</th><th className="px-4 py-3 font-medium">Crop / Batch</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Method</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Date</th>
              </tr></thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-t border-line align-middle">
                    <td className="px-4 py-3 font-mono text-xs text-ink break-all">{p.tranId}</td>
                    <td className="px-4 py-3 text-muted break-all">{p.buyerEmail || '—'}</td>
                    <td className="px-4 py-3 text-muted break-all">{p.operatorEmail || '—'}</td>
                    <td className="px-4 py-3 text-muted"><span className="text-ink">{p.cropName || '—'}</span><span className="block text-xs">{p.batchTitle || '—'}</span></td>
                    <td className="px-4 py-3 font-medium text-ink">{formatBdt(p.amount)}</td>
                    <td className="px-4 py-3 text-muted">{p.cardType || '—'}</td>
                    <td className="px-4 py-3">{statusBadge(p.status)}</td>
                    <td className="px-4 py-3 text-muted whitespace-nowrap">{p.createdAt ? formatDateTime(p.createdAt) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 p-4 xl:hidden">
            {filtered.map((p) => (
              <div key={p.id} className="rounded-control border border-line p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 break-all font-mono text-xs text-ink">{p.tranId}</p>
                  {statusBadge(p.status)}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div><dt className="text-muted">Buyer</dt><dd className="break-all text-ink">{p.buyerEmail || '—'}</dd></div>
                  <div><dt className="text-muted">Operator</dt><dd className="break-all text-ink">{p.operatorEmail || '—'}</dd></div>
                  <div><dt className="text-muted">Crop / Batch</dt><dd className="text-ink">{p.cropName || '—'}{p.batchTitle ? ` / ${p.batchTitle}` : ''}</dd></div>
                  <div><dt className="text-muted">Amount</dt><dd className="text-ink">{formatBdt(p.amount)}</dd></div>
                  <div><dt className="text-muted">Method</dt><dd className="text-ink">{p.cardType || '—'}</dd></div>
                  <div><dt className="text-muted">Date</dt><dd className="text-ink">{p.createdAt ? formatDateTime(p.createdAt) : '—'}</dd></div>
                </dl>
              </div>
            ))}
          </div>
        </>)}
      </CardBody></Card>
    </DashboardShell>
  );
}

export default function AdminTransactionsPage() {
  return <Suspense fallback={<DashboardShell title="Transactions" allowRoles={['admin']}><div className="h-40 animate-pulse rounded-card bg-cream" /></DashboardShell>}><TransactionsContent /></Suspense>;
}
