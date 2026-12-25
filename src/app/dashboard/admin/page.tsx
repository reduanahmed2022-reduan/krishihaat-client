'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Leaf, Package, ShieldCheck, Users } from 'lucide-react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch } from '@/lib/api';
import { formatBdt } from '@/lib/format';

interface AdminStats {
  totalUsers: number;
  totalOperators: number;
  operatorsWaitingVerification: number;
  totalBatches: number;
  totalOrders?: number;
  totalRevenueBdt: number;
  revenueByCategory: Array<{ category: string; revenue: number }>;
}

function StatCard({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: typeof Users }) {
  return (
    <Card className="min-w-0">
      <CardBody className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className="mt-2 text-3xl font-bold text-brand-deep">{value}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{note}</p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-section-green text-brand-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await authApiFetch<AdminStats>('/api/admin/stats');
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <DashboardShell title="Admin overview" allowRoles={['admin']}>
      {error ? (
        <Card className="mb-6 border-danger/20 bg-danger/5">
          <CardBody className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-danger">{error}</p>
            <Button variant="secondary" onClick={() => void load()}>Try again</Button>
          </CardBody>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}><CardBody className="p-5"><div className="h-24 animate-pulse rounded-control bg-cream" /></CardBody></Card>
          ))
        ) : stats ? (
          <>
            <StatCard label="Total Users" value={String(stats.totalUsers)} note="Buyer accounts" icon={Users} />
            <StatCard label="Total Operators" value={String(stats.totalOperators)} note="Farmer group accounts" icon={ShieldCheck} />
            <StatCard label="Waiting for Verification" value={String(stats.operatorsWaitingVerification)} note="Operators needing approval" icon={ShieldCheck} />
            <StatCard label="Total Batches" value={String(stats.totalBatches)} note="All harvest listings" icon={Package} />
            <StatCard label="Total Orders" value={String(stats.totalOrders ?? 0)} note="All marketplace orders" icon={Package} />
            <StatCard label="Total Revenue (BDT)" value={formatBdt(stats.totalRevenueBdt)} note="VALID payments only" icon={Leaf} />
          </>
        ) : null}
      </div>

      <Card className="mt-6">
        <CardBody className="p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-deep">Revenue by crop category</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                Calculated from VALID payments joined to batches and crops. Failed or cancelled payments are excluded.
              </p>
            </div>
            {stats ? (
              <div className="rounded-control border border-line bg-section-green px-3 py-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Total valid revenue</p>
                <p className="mt-1 text-sm font-semibold text-brand-deep">{formatBdt(stats.totalRevenueBdt)}</p>
              </div>
            ) : null}
          </div>

          <div className="mt-5">
            {loading ? (
              <div className="h-80 animate-pulse rounded-control bg-[#F3F8F9]" />
            ) : !stats || stats.revenueByCategory.length === 0 ? (
              <div className="flex h-80 items-center justify-center rounded-control border border-dashed border-line bg-[#F7FBFC] px-4 text-center">
                <div>
                  <p className="text-sm font-medium text-brand-deep">No revenue data yet</p>
                  <p className="mt-1 text-sm text-muted">When VALID payments exist, category revenue will appear here.</p>
                </div>
              </div>
            ) : (
              <div className="h-80 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.revenueByCategory} margin={{ top: 10, right: 12, left: 4, bottom: 8 }} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" stroke="#D4E8EC" vertical={false} />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 12, fill: '#5F747A' }}
                      axisLine={{ stroke: '#D4E8EC' }}
                      tickLine={false}
                      interval={0}
                      angle={-18}
                      textAnchor="end"
                      height={56}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: '#5F747A' }}
                      axisLine={false}
                      tickLine={false}
                      width={72}
                      tickFormatter={(value) => formatBdt(Number(value))}
                    />
                    <Tooltip
                      cursor={{ fill: '#EAF8FA' }}
                      formatter={(value) => [formatBdt(Number(value ?? 0)), 'Revenue (BDT)']}
                      labelStyle={{ color: '#16343D', fontWeight: 600 }}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #D4E8EC', boxShadow: '0 8px 24px rgba(7,59,76,0.08)' }}
                    />
                    <Bar dataKey="revenue" name="Revenue (BDT)" fill="#073B4C" radius={[8, 8, 0, 0]} maxBarSize={56} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          <p className="mt-4 text-xs text-muted">Values are shown in BDT and reflect valid completed payments only.</p>
        </CardBody>
      </Card>
    </DashboardShell>
  );
}
