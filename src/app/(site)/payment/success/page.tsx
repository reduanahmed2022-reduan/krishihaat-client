'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { CheckCircle2, CircleAlert, Clock3, Loader2 } from 'lucide-react';

import { useAuth } from '@/components/providers/auth-provider';
import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { authApiFetch, ApiRequestError } from '@/lib/api';
import { formatBdt, formatKg } from '@/lib/format';

interface Order {
  tranId: string;
  batchTitle: string;
  cropName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  farmName: string;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; order: Order }
  | { status: 'missing-tran' }
  | { status: 'unauthorized' }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get('tranId') ?? '').trim();
  const { user, isPending } = useAuth();
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    if (!tranId) {
      setState({ status: 'missing-tran' });
      return;
    }
    if (isPending) {
      setState({ status: 'loading' });
      return;
    }
    if (!user) {
      setState({ status: 'unauthorized' });
      return;
    }

    const controller = new AbortController();
    setState({ status: 'loading' });

    authApiFetch<Order>(`/api/orders/my/${encodeURIComponent(tranId)}`, { signal: controller.signal })
      .then((order) => {
        if (!controller.signal.aborted) setState({ status: 'ready', order });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;
        if (error instanceof ApiRequestError && (error.status === 401 || error.status === 403)) {
          setState({ status: 'unauthorized' });
          return;
        }
        if (error instanceof ApiRequestError && error.status === 404) {
          setState({ status: 'not-found' });
          return;
        }
        setState({ status: 'error', message: 'We could not load this order. Please try again.' });
      });

    return () => controller.abort();
  }, [isPending, tranId, user]);

  if (state.status === 'loading') {
    return <Shell title="Checking payment" icon={<Loader2 className="h-6 w-6 animate-spin text-brand-primary" aria-hidden="true" />}><p className="text-muted">Loading your order details...</p></Shell>;
  }

  if (state.status === 'missing-tran') {
    return (
      <Shell title="Payment reference missing" icon={<CircleAlert className="h-6 w-6 text-warning" aria-hidden="true" />}>
        <p className="text-muted">We could not find a transaction reference. If you just completed a payment, open your orders to check its status.</p>
        <Actions primaryHref="/batches" primaryLabel="Browse harvests" />
      </Shell>
    );
  }

  if (state.status === 'unauthorized') {
    return (
      <Shell title="Log in to view this order" icon={<CircleAlert className="h-6 w-6 text-warning" aria-hidden="true" />}>
        <p className="text-muted">Please log in with the buyer account that placed this order.</p>
        <Actions primaryHref={`/login?next=${encodeURIComponent(`/payment/success?tranId=${tranId}`)}`} primaryLabel="Log in" secondaryHref="/batches" secondaryLabel="Browse harvests" />
      </Shell>
    );
  }

  if (state.status === 'not-found') {
    return (
      <Shell title="Order not found" icon={<CircleAlert className="h-6 w-6 text-warning" aria-hidden="true" />}>
        <p className="text-muted">We could not find this order for your account. If you used a different account, log in with that buyer account.</p>
        <Actions primaryHref="/batches" primaryLabel="Browse harvests" />
      </Shell>
    );
  }

  if (state.status === 'error') {
    return (
      <Shell title="Could not load order" icon={<CircleAlert className="h-6 w-6 text-danger" aria-hidden="true" />}>
        <p className="text-muted">{state.message}</p>
        <Actions primaryHref="/batches" primaryLabel="Browse harvests" />
      </Shell>
    );
  }

  const { order } = state;
  const refundPending = order.paymentStatus === 'refund_pending';
  const paid = order.paymentStatus === 'paid';
  const confirmed = paid && (order.status === 'confirmed' || order.status === 'dispatched' || order.status === 'delivered');
  const awaitingVerification = !refundPending && !confirmed;

  return (
    <Shell
      title={
        refundPending
          ? 'Payment received, but the harvest sold out'
          : confirmed
            ? 'Payment confirmed'
            : 'Payment verification pending'
      }
      icon={
        refundPending || awaitingVerification
          ? <Clock3 className="h-6 w-6 text-warning" aria-hidden="true" />
          : <CheckCircle2 className="h-6 w-6 text-success" aria-hidden="true" />
      }
    >
      {refundPending ? (
        <div className="rounded-control border border-warning/20 bg-warning/10 px-4 py-3 text-sm leading-relaxed text-warning" role="status">
          Your payment was validated, but this harvest no longer had enough kilograms available. The order is marked as refund pending. The payment record has been kept for refund tracking.
        </div>
      ) : awaitingVerification ? (
        <div className="rounded-control border border-warning/20 bg-warning/10 px-4 py-3 text-sm leading-relaxed text-warning" role="status">
          We have not confirmed this payment yet. Do not submit another payment for this order; the status will update after
          verification.
        </div>
      ) : (
        <p className="text-muted">Your pre-order was validated successfully. The operator can now see your confirmed order.</p>
      )}

      <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
        <Detail label="Batch" value={order.batchTitle} />
        <Detail label="Crop" value={order.cropName} />
        <Detail label="Farm" value={order.farmName} />
        <Detail label="Quantity" value={formatKg(order.quantityKg)} />
        <Detail label="Amount" value={formatBdt(order.totalAmount)} />
        <Detail label="Transaction ID" value={order.tranId} mono />
        <Detail label="Order status" value={labelForOrderStatus(order.status)} />
        <Detail label="Payment status" value={labelForPaymentStatus(order.paymentStatus)} />
      </dl>

      <Actions primaryHref="/batches" primaryLabel="Browse more harvests" secondaryHref="/dashboard/user/orders" secondaryLabel="My Orders" />
    </Shell>
  );
}

function labelForOrderStatus(status: string): string {
  const map: Record<string, string> = { pending: 'Pending', confirmed: 'Confirmed', dispatched: 'Dispatched', delivered: 'Delivered', failed: 'Failed', cancelled: 'Cancelled' };
  return map[status] ?? status;
}

function labelForPaymentStatus(status: string): string {
  const map: Record<string, string> = { unpaid: 'Unpaid', paid: 'Paid', refund_pending: 'Refund Pending' };
  return map[status] ?? status;
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-control bg-cream px-4 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`mt-1 font-medium text-ink ${mono ? 'break-all font-mono text-xs' : ''}`}>{value}</dd>
    </div>
  );
}

function Shell({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="public-container section-spacing">
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardBody className="p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">{icon}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">Payment result</p>
                <h1 className="mt-2 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">{title}</h1>
              </div>
            </div>
            <div className="mt-6">{children}</div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

function Actions({ primaryHref, primaryLabel, secondaryHref, secondaryLabel }: { primaryHref: string; primaryLabel: string; secondaryHref?: string; secondaryLabel?: string }) {
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <Link href={primaryHref} prefetch={false} className={buttonStyles()}>
        {primaryLabel}
      </Link>
      {secondaryHref && secondaryLabel ? (
        <Link href={secondaryHref} prefetch={false} className={buttonStyles({ variant: 'secondary' })}>
          {secondaryLabel}
        </Link>
      ) : null}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<section className="public-container section-spacing"><div className="mx-auto max-w-3xl rounded-card border border-line bg-surface p-8 text-muted">Loading payment result...</div></section>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
