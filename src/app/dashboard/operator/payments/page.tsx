'use client';

import { useEffect, useMemo, useState } from 'react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { StatusPill } from '@/components/dashboard/status-pill';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch } from '@/lib/api';
import { formatBdt, formatDate } from '@/lib/format';

interface PaymentRow {
  id: string;
  tranId: string;
  orderId: string;
  batchId: string;
  amount: number;
  status: string;
  cardType: string;
  cropName: string;
  buyerEmail: string;
  createdAt: string;
}

export default function OperatorPaymentsPage() {
  const [rows, setRows] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    authApiFetch<PaymentRow[]>('/api/operator/payments')
      .then((data) => {
        if (!active) return;
        setRows(Array.isArray(data) ? data : []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not load payments.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalEarned = useMemo(
    () => rows.filter((r) => r.status === 'VALID').reduce((sum, r) => sum + Number(r.amount || 0), 0),
    [rows],
  );

  return (
    <DashboardShell title="Payments / Earnings" allowRoles={['operator']}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Card><CardBody className="p-5"><p className="text-sm font-medium text-muted">Total earned (VALID only)</p><p className="mt-2 text-2xl font-bold tabular-nums text-brand-deep">{formatBdt(totalEarned)}</p></CardBody></Card>
          <Card><CardBody className="p-5"><p className="text-sm font-medium text-muted">Payment records</p><p className="mt-2 text-2xl font-bold tabular-nums text-brand-deep">{rows.length}</p></CardBody></Card>
        </div>

        <Card>
          <CardBody className="p-0">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <h2 className="text-lg font-semibold text-brand-deep">Payment records</h2>
              <p className="mt-1 text-sm text-muted">Payments for your batches. Total earned counts VALID payments only.</p>
            </div>
            {loading ? (
              <div className="p-6 text-sm text-muted">Loading payments...</div>
            ) : error ? (
              <div className="p-6 text-sm text-danger">{error}</div>
            ) : rows.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted">No payment records yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Transaction ID</th>
                      <th className="px-5 py-3 font-semibold">Order</th>
                      <th className="px-5 py-3 font-semibold">Crop</th>
                      <th className="px-5 py-3 font-semibold">Amount</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td className="px-5 py-4 font-medium text-ink break-all">{row.tranId}</td>
                        <td className="px-5 py-4 text-muted break-all">{row.orderId}</td>
                        <td className="px-5 py-4 text-muted">{row.cropName}</td>
                        <td className="px-5 py-4 font-medium text-ink">{formatBdt(row.amount)}</td>
                        <td className="px-5 py-4">
                          <StatusPill
                            label={row.status === 'VALID' ? 'Valid' : row.status === 'FAILED' ? 'Failed' : row.status === 'CANCELLED' ? 'Cancelled' : row.status}
                            tone={row.status === 'VALID' ? 'green' : row.status === 'FAILED' || row.status === 'CANCELLED' ? 'red' : 'gray'}
                          />
                        </td>
                        <td className="px-5 py-4 text-muted">{formatDate(row.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </DashboardShell>
  );
}
