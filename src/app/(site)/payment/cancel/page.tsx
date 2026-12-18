'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Ban } from 'lucide-react';

import { buttonStyles } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get('tranId') ?? '').trim();

  return (
    <section className="public-container section-spacing">
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardBody className="p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <Ban className="mt-0.5 h-6 w-6 shrink-0 text-warning" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">Payment result</p>
                <h1 className="mt-2 font-display text-2xl font-semibold text-brand-deep sm:text-3xl">Payment cancelled</h1>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <p className="text-muted">
                You cancelled the payment before it was completed. No order was confirmed and no harvest was reserved.
              </p>
              {tranId ? (
                <div className="rounded-control bg-cream px-4 py-3 text-sm">
                  <span className="text-muted">Transaction reference: </span>
                  <span className="break-all font-mono text-xs font-medium text-ink">{tranId}</span>
                </div>
              ) : null}
              <p className="text-sm text-muted">
                If you still want this harvest, you can go back to the listings and place a new pre-order.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/batches" prefetch={false} className={buttonStyles()}>
                Back to harvests
              </Link>
              <Link href="/" prefetch={false} className={buttonStyles({ variant: 'secondary' })}>
                Go home
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<section className="public-container section-spacing"><div className="mx-auto max-w-3xl rounded-card border border-line bg-surface p-8 text-muted">Loading...</div></section>}>
      <PaymentCancelContent />
    </Suspense>
  );
}
