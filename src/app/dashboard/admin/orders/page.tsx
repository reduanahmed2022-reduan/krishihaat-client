'use client';

import { useEffect, useState } from 'react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { StatusPill, labelOrderStatus, labelPaymentStatus, orderTone, paymentTone } from '@/components/dashboard/status-pill';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch } from '@/lib/api';
import { formatBdt, formatDate, formatKg } from '@/lib/format';

interface AdminOrder {
  id: string;
  tranId: string;
  buyerName: string;
  buyerEmail: string;
  batchTitle: string;
  cropName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string | null;
}

export default function AdminOrdersPage() {
  const [rows, setRows] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authApiFetch<AdminOrder[]>('/api/admin/orders')
      .then((data) => { if (active) { setRows(Array.isArray(data) ? data : []); setError(null); } })
      .catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : 'Could not load orders.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <DashboardShell title="All orders" allowRoles={['admin']}>
      <Card>
        <CardBody className="p-0">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <h2 className="text-lg font-semibold text-brand-deep">All orders</h2>
            <p className="mt-1 text-sm text-muted">All marketplace orders with buyer, batch, quantity, total, and status.</p>
          </div>
          {loading ? <div className="p-6 text-sm text-muted">Loading orders...</div> : error ? <div className="p-6 text-sm text-danger">{error}</div> : rows.length === 0 ? <div className="p-8 text-center text-sm text-muted">No orders found.</div> : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-cream/70 text-muted"><tr>
                  <th className="px-4 py-3 font-medium">Buyer</th>
                  <th className="px-4 py-3 font-medium">Batch</th>
                  <th className="px-4 py-3 font-medium">Quantity</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Order Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr></thead>
                <tbody>
                  {rows.map((o) => (
                    <tr key={o.id} className="border-t border-line align-top">
                      <td className="px-4 py-3"><p className="font-medium text-ink">{o.buyerName || 'Buyer'}</p><p className="text-xs text-muted break-all">{o.buyerEmail}</p></td>
                      <td className="px-4 py-3"><p className="font-medium text-ink">{o.batchTitle}</p><p className="text-xs text-muted">{o.cropName}</p></td>
                      <td className="px-4 py-3 text-muted">{formatKg(o.quantityKg)}</td>
                      <td className="px-4 py-3 font-medium text-ink">{formatBdt(o.totalAmount)}</td>
                      <td className="px-4 py-3"><StatusPill label={labelPaymentStatus(o.paymentStatus)} tone={paymentTone(o.paymentStatus)} /></td>
                      <td className="px-4 py-3"><StatusPill label={labelOrderStatus(o.status)} tone={orderTone(o.status)} /></td>
                      <td className="px-4 py-3 text-muted">{o.createdAt ? formatDate(o.createdAt) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </DashboardShell>
  );
}
