'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import {
  StatusPill,
  labelOrderStatus,
  labelPaymentStatus,
  orderTone,
  paymentTone,
} from '@/components/dashboard/status-pill';
import { buttonStyles } from '@/components/ui/button';
import { ApiRequestError, authApiFetch } from '@/lib/api';
import { formatBdt, formatDate, formatDateTime } from '@/lib/format';

interface OrderDetails {
  id: string;
  tranId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string; unauthorized: boolean }
  | { status: 'ready'; order: OrderDetails };

function OrderDetailsContent() {
  const searchParams = useSearchParams();
  const tranId = (searchParams.get('tranId') ?? '').trim();

  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!tranId) {
      setState({ status: 'error', message: 'No order was selected.', unauthorized: false });
      return;
    }

    const controller = new AbortController();
    setState({ status: 'loading' });

    authApiFetch<OrderDetails>(
      `/api/operator/orders/details?tranId=${encodeURIComponent(tranId)}`,
      { signal: controller.signal },
    )
      .then((order) => {
        if (!controller.signal.aborted) setState({ status: 'ready', order });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) return;

        const status = error instanceof ApiRequestError ? error.status : 0;
        const unauthorized = status === 401 || status === 403;
        const message = unauthorized
          ? 'Your session has expired. Please log in again.'
          : status === 404
            ? 'The order may not exist or you may not have access to it.'
            : error instanceof Error && error.message
              ? error.message
              : 'Could not load order details. Please try again.';

        setState({ status: 'error', message, unauthorized });
      });

    return () => controller.abort();
  }, [tranId, retryKey]);

  if (state.status === 'loading') {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1, 2].map((index) => (
          <div key={index} className="h-24 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="mx-auto max-w-2xl rounded-card border border-line bg-surface p-8 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-warning">Could not load order</p>
        <h2 className="mt-2 text-2xl font-bold text-brand-deep">
          {state.unauthorized ? 'Please log in' : 'Order Not Found'}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{state.message}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => setRetryKey((key) => key + 1)} className={buttonStyles()}>
            Try again
          </button>
          <Link
            href={state.unauthorized ? '/login' : '/dashboard/operator/orders'}
            prefetch={false}
            className={buttonStyles({ variant: 'secondary' })}
          >
            {state.unauthorized ? 'Log in' : 'Back to orders'}
          </Link>
          <Link href="/dashboard/operator" prefetch={false} className={buttonStyles({ variant: 'secondary' })}>
            Operator dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { order } = state;

  return (
    <>
      <h3 className="mb-4 text-lg font-semibold text-brand-deep">Order Information</h3>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">Transaction ID</dt>
          <dd className="font-medium text-ink">{order.tranId}</dd>
        </div>
        <div>
          <dt className="text-muted">Order ID</dt>
          <dd className="font-medium text-ink">{order.id}</dd>
        </div>
        <div>
          <dt className="text-muted">Status</dt>
          <dd>
            <StatusPill label={labelOrderStatus(order.status)} tone={orderTone(order.status)} />
          </dd>
        </div>
        <div>
          <dt className="text-muted">Payment Status</dt>
          <dd>
            <StatusPill
              label={labelPaymentStatus(order.paymentStatus)}
              tone={paymentTone(order.paymentStatus)}
            />
          </dd>
        </div>
        <div>
          <dt className="text-muted">Created At</dt>
          <dd>{formatDateTime(order.createdAt)}</dd>
        </div>
      </dl>

      <h3 className="mb-4 mt-6 text-lg font-semibold text-brand-deep">Batch & Crop</h3>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">Batch</dt>
          <dd className="font-medium text-ink">{order.batchTitle}</dd>
        </div>
        <div>
          <dt className="text-muted">Crop</dt>
          <dd className="font-medium text-ink">{order.cropName}</dd>
        </div>
        <div>
          <dt className="text-muted">Harvest Date</dt>
          <dd>{formatDate(order.harvestDate)}</dd>
        </div>
        <div>
          <dt className="text-muted">Farm</dt>
          <dd className="font-medium text-ink">{order.farmName}</dd>
        </div>
      </dl>

      <h3 className="mb-4 mt-6 text-lg font-semibold text-brand-deep">Customer Delivery</h3>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">Buyer Name</dt>
          <dd className="font-medium text-ink">{order.buyerName}</dd>
        </div>
        <div>
          <dt className="text-muted">Buyer Email</dt>
          <dd className="text-muted">{order.buyerEmail}</dd>
        </div>
        <div>
          <dt className="text-muted">Buyer Phone</dt>
          <dd className="font-medium text-ink">{order.buyerPhone}</dd>
        </div>
        <div>
          <dt className="text-muted">Delivery Address</dt>
          <dd className="font-medium text-ink">{order.deliveryAddress}</dd>
        </div>
        <div>
          <dt className="text-muted">Delivery District</dt>
          <dd className="font-medium text-ink">{order.deliveryDistrict}</dd>
        </div>
      </dl>

      <h3 className="mb-4 mt-6 text-lg font-semibold text-brand-deep">Product & Amount</h3>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">Quantity</dt>
          <dd className="font-medium text-ink">{order.quantityKg} kg</dd>
        </div>
        <div>
          <dt className="text-muted">Price per kg</dt>
          <dd className="font-medium text-ink">{formatBdt(order.pricePerKg)}/kg</dd>
        </div>
        <div>
          <dt className="text-muted">Total Amount</dt>
          <dd className="font-medium text-brand-deep">{formatBdt(order.totalAmount)}</dd>
        </div>
      </dl>
    </>
  );
}

export default function OperatorOrderDetailsContent() {
  return <OrderDetailsContent />;
}
