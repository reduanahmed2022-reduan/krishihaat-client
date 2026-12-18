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
            <StatCard label="Total Revenue (BDT)" value={formatBdt(stats.totalRevenueBdt)} note="VALID payments only" icon={Leaf} />
          </>
        ) : null}
      </div>

      <Card className="mt-6">
        <CardBody className="p-5 sm:p-6">
          <h2 className="text-xl font-bold text-brand-deep">Revenue by crop category</h2>
          <p className="mt-1 text-sm text-muted">Calculated from VALID payments joined to their batches. Failed or cancelled payments are excluded.</p>
          <div className="mt-5">
            {loading ? (
              <div className="h-72 animate-pulse rounded-control bg-cream" />
            ) : !stats || stats.revenueByCategory.length === 0 ? (
              <div className="flex h-72 items-center justify-center rounded-control border border-dashed border-line bg-cream/60 px-4 text-center">
                <div>
                  <p className="text-sm font-medium text-brand-deep">No revenue data yet</p>
                  <p className="mt-1 text-sm text-muted">When VALID payments exist, category revenue will appear here.</p>
                </div>
              </div>
            ) : (
              <div className="h-72 w-full min-w-0 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.revenueByCategory} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e1d3" />
                    <XAxis dataKey="category" tick={{ fontSize: 12 }} interval={0} />
                    <YAxis tick={{ fontSize: 12 }} width={64} />
                    <Tooltip formatter={(value) => formatBdt(Number(value ?? 0))} />
                    <Bar dataKey="revenue" name="Revenue" fill="#35563a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </CardBody>
      </Card>
    </DashboardShell>
  );
}
