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
import { BatchImage } from '@/components/shared/batch-image';
import { ApiRequestError, authApiFetch } from '@/lib/api';
import { formatBdt, formatDate, formatDateTime, formatKg } from '@/lib/format';

interface OrderDetail {
  id: string;
  tranId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  farmName: string;
  operatorEmail: string;
  harvestDate: string;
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
  createdAt: string | null;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string; unauthorized: boolean }
  | { status: 'ready'; order: OrderDetail };

export default function UserOrderDetailsContent() {
  const searchParams = useSearchParams();
  const orderTranId = (searchParams.get('id') ?? '').trim();

  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!orderTranId) {
      setState({ status: 'error', message: 'No order was selected.', unauthorized: false });
      return;
    }

    const controller = new AbortController();
    setState({ status: 'loading' });

    authApiFetch<OrderDetail>(`/api/orders/my/${encodeURIComponent(orderTranId)}`, {
      signal: controller.signal,
    })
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
            ? 'This order was not found for your account.'
            : error instanceof Error && error.message
              ? error.message
              : 'Could not load this order. Please try again.';

        setState({ status: 'error', message, unauthorized });
      });

    return () => controller.abort();
  }, [orderTranId, retryKey]);

  if (state.status === 'loading') {
    return (
      <div className="min-h-screen bg-surface/95 p-8 sm:p-6 lg:p-8" aria-busy="true">
        <div className="mx-auto max-w-4xl animate-pulse rounded-xl bg-white/95 p-8 shadow-soft sm:p-10">
          <div className="mb-6 h-72 rounded-xl bg-cream" />
          <div className="mb-3 h-7 w-2/3 rounded bg-cream" />
          <div className="h-4 w-1/3 rounded bg-cream" />
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="min-h-screen bg-surface/95 p-8 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-2xl rounded-2xl bg-white/95 p-6 shadow-soft sm:p-8">
          <h2 className="mb-4 text-2xl font-semibold text-brand-deep">
            {state.unauthorized ? 'Please log in' : 'Order Not Found'}
          </h2>
          <p className="mb-6 text-muted/60">{state.message}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setRetryKey((key) => key + 1)} className={buttonStyles()}>
              Try again
            </button>
            <Link
              href={state.unauthorized ? '/login' : '/dashboard/user/orders'}
              className={buttonStyles({ variant: 'secondary' })}
            >
              {state.unauthorized ? 'Log in' : 'Back to orders'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { order } = state;

  return (
    <div className="min-h-screen bg-surface/95 p-8 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white/95 p-8 shadow-soft sm:p-10">
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <BatchImage
              src={order.image}
              alt={order.batchTitle}
              priority
              className="mb-6 h-[300px] rounded-xl md:h-[400px]"
            />

            <div className="mb-6">
              <h1 className="text-3xl font-bold text-brand-deep">{order.batchTitle}</h1>
              <p className="mb-1 text-muted/60">{order.farmName}</p>
              <p className="text-sm text-muted/60">{order.cropName}</p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-muted">Quantity</p>
                <p className="text-2xl font-bold text-ink">{formatKg(order.quantityKg)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted">Unit price</p>
                <p className="text-2xl font-bold text-ink">{formatBdt(order.pricePerKg)} BDT</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm font-medium text-muted">Total amount</p>
              <p className="text-3xl font-bold text-brand-deep">{formatBdt(order.totalAmount)} BDT</p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3">
              <div>
                <p className="mb-1 text-sm font-medium text-muted">Order status</p>
                <StatusPill label={labelOrderStatus(order.status)} tone={orderTone(order.status)} />
              </div>
              <div>
                <p className="mb-1 text-sm font-medium text-muted">Payment status</p>
                <StatusPill
                  label={labelPaymentStatus(order.paymentStatus)}
                  tone={paymentTone(order.paymentStatus)}
                />
              </div>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-muted">Order date</p>
                <p className="text-ink">{formatDateTime(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted">Harvest date</p>
                <p className="text-ink">{formatDate(order.harvestDate)}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <dt className="text-xs text-muted">Order ID</dt>
              <dd className="break-all font-medium text-ink">{order.tranId}</dd>
              <dt className="text-xs text-muted">Farmer Group</dt>
              <dd className="font-medium text-ink">{order.farmName}</dd>
              <dt className="text-xs text-muted">Delivery address</dt>
              <dd className="font-medium text-ink">{order.deliveryAddress}</dd>
              <dt className="text-xs text-muted">District</dt>
              <dd className="font-medium text-ink">{order.deliveryDistrict}</dd>
            </dl>
          </div>

          <div className="rounded-2xl bg-white/95 p-6 shadow-soft sm:p-8 lg:col-span-4">
            <h3 className="mb-4 text-xl font-semibold text-brand-deep">Farmer Information</h3>
            <p className="mb-2 text-muted/60">Farmer Email</p>
            <p className="break-all font-medium">{order.operatorEmail || 'Not available'}</p>
            <p className="mb-2 mt-4 text-muted/60">Farm Name</p>
            <p className="font-medium">{order.farmName || 'Not available'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
