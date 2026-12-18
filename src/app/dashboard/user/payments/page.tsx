'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { StatusPill } from '@/components/dashboard/status-pill';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { formatBdt, formatDateTime } from '@/lib/format';

interface Payment {
  id: string;
  tranId: string;
  batchTitle: string;
  amount: number;
  status: string;
  cardType: string;
  valId: string;
  paidAt: string | null;
  createdAt: string | null;
}

type LoadState = { status: 'loading' } | { status: 'ready'; payments: Payment[] } | { status: 'error'; message: string };

function paymentStatusLabel(status: string): string {
  const map: Record<string, string> = { valid: 'VALID', failed: 'FAILED', cancelled: 'CANCELLED' };
  return map[status] ?? status.toUpperCase();
}

function paymentStatusTone(status: string): 'green' | 'amber' | 'red' | 'gray' {
  if (status === 'valid') return 'green';
  if (status === 'failed' || status === 'cancelled') return 'red';
  return 'gray';
}

function PaymentsContent() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    authApiFetch<Payment[]>('/api/payments/my', { signal: controller.signal })
      .then((payments) => {
        if (!controller.signal.aborted) setState({ status: 'ready', payments });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
        const message = error instanceof ApiRequestError || error instanceof Error ? error.message : 'Could not load payment history.';
        setState({ status: 'error', message });
      });

    return () => controller.abort();
  }, [retry]);

  if (state.status === 'loading') {
    return (
      <div className="space-y-3" aria-hidden="true">
        {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-card border border-line bg-surface" />)}
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <Card>
        <CardBody className="p-6">
          <h2 className="text-lg font-semibold text-brand-deep">Could not load payment history</h2>
          <p className="mt-2 text-sm text-muted">{state.message}</p>
          <button type="button" onClick={() => setRetry((n) => n + 1)} className={buttonStyles({ className: 'mt-4' })}>
            Try again
          </button>
        </CardBody>
      </Card>
    );
  }

  if (state.payments.length === 0) {
    return (
      <Card>
        <CardBody className="p-8 text-center">
          <h2 className="text-xl font-semibold text-brand-deep">No payment records yet</h2>
          <p className="mt-2 text-sm text-muted">Payments from your pre-orders will appear here.</p>
          <Link href="/batches" prefetch={false} className={buttonStyles({ className: 'mt-5' })}>
            Browse harvests
          </Link>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardBody className="p-0">
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Batch / crop</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Transaction ID</th>
                <th className="px-5 py-3 font-semibold">Method</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.payments.map((payment) => (
                <tr key={payment.id} className="align-top">
                  <td className="px-5 py-4 font-medium text-ink">{payment.batchTitle}</td>
                  <td className="px-5 py-4 tabular-nums text-ink">{formatBdt(payment.amount)}</td>
                  <td className="px-5 py-4">
                    <span className="break-all font-mono text-xs text-muted">{payment.tranId}</span>
                  </td>
                  <td className="px-5 py-4 text-muted">{payment.cardType || '—'}</td>
                  <td className="px-5 py-4">
                    <StatusPill label={paymentStatusLabel(payment.status)} tone={paymentStatusTone(payment.status)} />
                  </td>
                  <td className="px-5 py-4 text-muted">{formatDateTime(payment.paidAt ?? payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-line md:hidden">
          {state.payments.map((payment) => (
            <div key={payment.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-ink">{payment.batchTitle}</p>
                  <p className="mt-1 text-sm tabular-nums text-brand-deep">{formatBdt(payment.amount)}</p>
                </div>
                <StatusPill label={paymentStatusLabel(payment.status)} tone={paymentStatusTone(payment.status)} />
              </div>
              <dl className="grid gap-2 text-sm">
                <div>
                  <dt className="text-xs text-muted">Transaction ID</dt>
                  <dd className="mt-0.5 break-all font-mono text-xs text-ink">{payment.tranId}</dd>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <dt className="text-xs text-muted">Method</dt>
                    <dd className="text-ink">{payment.cardType || '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Date</dt>
                    <dd className="text-ink">{formatDateTime(payment.paidAt ?? payment.createdAt)}</dd>
                  </div>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

export default function PaymentHistoryPage() {
  return (
    <DashboardShell title="Payment history" allowRoles={['user']}>
      <PaymentsContent />
    </DashboardShell>
  );
}
