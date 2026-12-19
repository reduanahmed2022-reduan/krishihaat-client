'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { Button, buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch } from '@/lib/api';
import { formatBdt, formatDate, formatKg } from '@/lib/format';

type Status = 'open' | 'dispatched' | 'delivered' | 'cancelled';
interface AdminBatch {
  id: string; image: string; title: string; cropName: string; category: string; district: string; harvestDate: string;
  soldKg: number; totalKg: number; availableKg: number; pricePerKg: number; status: string; operatorName: string; operatorEmail: string; farmName: string;
}
const STATUS_OPTIONS: Array<{ value: '' | Status; label: string }> = [
  { value: '', label: 'All' }, { value: 'open', label: 'Open' }, { value: 'dispatched', label: 'Dispatched' }, { value: 'delivered', label: 'Delivered' }, { value: 'cancelled', label: 'Cancelled' },
];

function statusBadge(status: string) {
  const styles: Record<string, string> = { open: 'bg-green-100 text-green-800', dispatched: 'bg-blue-100 text-blue-800', delivered: 'bg-slate-100 text-slate-700', cancelled: 'bg-amber-100 text-amber-800' };
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] ?? 'bg-slate-100 text-slate-700'}`}>{label}</span>;
}
function BatchImage({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return <div className="flex h-14 w-14 items-center justify-center rounded-control bg-section-green text-[10px] font-semibold text-brand-primary">Batch</div>;
  return <Image src={src} alt={alt} width={56} height={56} className="h-14 w-14 rounded-control border border-line object-cover" onError={() => setBroken(true)} unoptimized />;
}

function BatchesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const raw = searchParams.get('status');
  const statusFilter: '' | Status = raw === 'open' || raw === 'dispatched' || raw === 'delivered' || raw === 'cancelled' ? raw : '';
  const [rows, setRows] = useState<AdminBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : '';
      setRows(await authApiFetch<AdminBatch[]>(`/api/admin/batches${qs}`));
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load batches.'); }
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
    return rows.filter((b) => [b.title,b.cropName,b.category,b.district,b.operatorName,b.operatorEmail,b.farmName,b.status].some((v) => String(v||'').toLowerCase().includes(q)));
  }, [rows, search]);

  return (
    <DashboardShell title="All batches" allowRoles={['admin']}>
      <div className="mb-5 grid gap-4 lg:grid-cols-[1fr_220px] lg:items-end">
        <div>
          <p className="text-sm text-muted">Read-only view of all harvest batches across operators.</p>
          <label className="mt-3 block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Search batches</span>
            <div className="flex gap-2">
              <input type="search" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search title, crop, operator, district..." className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink" />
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
        : filtered.length === 0 ? <div className="p-8 text-center"><p className="text-base font-semibold text-brand-deep">{search.trim() || statusFilter ? 'No batches match your search or filter' : 'No batches found'}</p><p className="mt-2 text-sm text-muted">Try a different search term or clear filters.</p><div className="mt-4 flex flex-wrap justify-center gap-2">{search.trim() ? <Button variant="secondary" onClick={() => setSearch('')}>Clear search</Button> : null}{statusFilter ? <Button variant="secondary" onClick={() => setStatus('')}>Clear filter</Button> : null}</div></div>
        : (<>
          <div className="hidden overflow-x-auto xl:block">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-cream/70 text-muted"><tr>
                <th className="px-4 py-3 font-medium">Batch</th><th className="px-4 py-3 font-medium">Operator</th><th className="px-4 py-3 font-medium">Crop</th><th className="px-4 py-3 font-medium">Harvest</th><th className="px-4 py-3 font-medium">Sold / Total</th><th className="px-4 py-3 font-medium">Price/kg</th><th className="px-4 py-3 font-medium">Status</th>
              </tr></thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id} className="border-t border-line align-middle">
                    <td className="px-4 py-3"><div className="flex items-center gap-3"><BatchImage src={b.image} alt={b.title} /><div className="min-w-0"><p className="font-medium text-ink">{b.title}</p><p className="text-xs text-muted">{b.district}</p></div></div></td>
                    <td className="px-4 py-3"><p className="text-ink">{b.operatorName || '—'}</p><p className="text-xs text-muted">{b.farmName || b.operatorEmail}</p></td>
                    <td className="px-4 py-3 text-muted">{b.cropName}<span className="block text-xs">{b.category}</span></td>
                    <td className="px-4 py-3 text-muted">{formatDate(b.harvestDate)}</td>
                    <td className="px-4 py-3 text-muted">{formatKg(b.soldKg)} / {formatKg(b.totalKg)}</td>
                    <td className="px-4 py-3 text-muted">{formatBdt(b.pricePerKg)}</td>
                    <td className="px-4 py-3">{statusBadge(b.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 p-4 xl:hidden">
            {filtered.map((b) => (
              <div key={b.id} className="rounded-control border border-line p-4">
                <div className="flex items-start gap-3">
                  <BatchImage src={b.image} alt={b.title} />
                  <div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><p className="font-medium text-ink">{b.title}</p>{statusBadge(b.status)}</div><p className="mt-1 text-xs text-muted">{b.cropName} · {b.category}</p></div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div><dt className="text-muted">Operator</dt><dd className="text-ink">{b.operatorName || b.operatorEmail}</dd></div>
                  <div><dt className="text-muted">Farm</dt><dd className="text-ink">{b.farmName || '—'}</dd></div>
                  <div><dt className="text-muted">Harvest</dt><dd className="text-ink">{formatDate(b.harvestDate)}</dd></div>
                  <div><dt className="text-muted">Sold / Total</dt><dd className="text-ink">{formatKg(b.soldKg)} / {formatKg(b.totalKg)}</dd></div>
                  <div><dt className="text-muted">Price/kg</dt><dd className="text-ink">{formatBdt(b.pricePerKg)}</dd></div>
                  <div><dt className="text-muted">District</dt><dd className="text-ink">{b.district}</dd></div>
                </dl>
              </div>
            ))}
          </div>
        </>)}
      </CardBody></Card>
    </DashboardShell>
  );
}

export default function AdminBatchesPage() {
  return <Suspense fallback={<DashboardShell title="All batches" allowRoles={['admin']}><div className="h-40 animate-pulse rounded-card bg-cream" /></DashboardShell>}><BatchesContent /></Suspense>;
}
