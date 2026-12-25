'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Clock3 } from 'lucide-react';

import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';

function PaymentPendingContent() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get('tranId') ?? '').trim();

  return (
    <section className="public-container section-spacing">
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardBody className="p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 h-6 w-6 shrink-0 text-warning" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">Payment result</p>
                <h1 className="mt-2 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">
                  Payment verification pending
                </h1>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <p className="text-muted">
                We could not confirm the final payment status from the payment gateway yet. Your order status will
                update after verification is completed.
              </p>
              <div className="rounded-control border border-warning/20 bg-warning/10 px-4 py-3 text-sm leading-relaxed text-warning" role="status">
                Please do not submit another payment for this order while verification is pending.
              </div>
              {tranId ? (
                <div className="rounded-control bg-cream px-4 py-3 text-sm">
                  <span className="text-muted">Transaction reference: </span>
                  <span className="break-all font-mono text-xs font-medium text-ink">{tranId}</span>
                </div>
              ) : null}
              <p className="text-sm text-muted">
                If the status does not update, check your orders page before trying again.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard/user/orders" prefetch={false} className={buttonStyles()}>
                View my orders
              </Link>
              <Link href="/batches" prefetch={false} className={buttonStyles({ variant: 'secondary' })}>
                Browse harvests
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

export default function PaymentPendingPage() {
  return (
    <Suspense
      fallback={
        <section className="public-container section-spacing">
          <div className="mx-auto max-w-3xl rounded-card border border-line bg-surface p-8 text-muted">Loading...</div>
        </section>
      }
    >
      <PaymentPendingContent />
    </Suspense>
  );
}
