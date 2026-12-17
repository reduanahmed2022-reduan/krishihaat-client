'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Package,
  Store,
  Truck,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { BatchDetailsSkeleton } from '@/components/shared/batch-details-skeleton';
import { ErrorState } from '@/components/shared/error-state';
import { FarmNotFound } from '@/components/shared/farm-not-found';
import { StatusBadge } from '@/components/shared/status-badge';
import { buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ApiRequestError } from '@/lib/api';
import { getBatchAvailability } from '@/lib/batch-status';
import { formatBdt, formatDate, formatKg } from '@/lib/format';
import { fetchBatchById } from '@/lib/public-api';
import type { Batch } from '@/types/public';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; batch: Batch }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

interface BatchDetailsProps {
  id: string;
}

export function BatchDetails({ id }: BatchDetailsProps) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    fetchBatchById(id, { signal: controller.signal })
      .then((batch) => {
        if (!controller.signal.aborted) {
          setState({ status: 'ready', batch });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
          return;
        }
        if (error instanceof ApiRequestError && (error.status === 404 || error.status === 400)) {
          setState({ status: 'not-found' });
          return;
        }
        setState({
          status: 'error',
          message: 'We could not load this harvest. Please try again.',
        });
      });

    return () => controller.abort();
  }, [id, retryCount]);

  if (state.status === 'loading') {
    return <BatchDetailsSkeleton />;
  }

  if (state.status === 'not-found') {
    return (
      <FarmNotFound
        title="This harvest could not be found"
        description="The batch may have been removed or the link may be incorrect. Explore the open harvests instead."
        showBatchesLink
      />
    );
  }

  if (state.status === 'error') {
    return (
      <div className="public-container section-spacing">
        <ErrorState
          message={state.message}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      </div>
    );
  }

  const { batch } = state;
  const availability = getBatchAvailability(batch);
  const progress =
    batch.totalKg > 0
      ? Math.min(100, Math.max(0, Math.round((batch.availableKg / batch.totalKg) * 100)))
      : 0;

  return (
    <div className="public-container section-spacing">
      <nav className="mb-7 flex flex-wrap items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/" prefetch={false} className="hover:text-brand-deep">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/batches" prefetch={false} className="hover:text-brand-deep">
          Harvest Batches
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-ink" aria-current="page">
          {batch.title}
        </span>
      </nav>

      <Link
        href="/batches"
        prefetch={false}
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Harvest Batches
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge batch={batch} />
            <span className="rounded-full bg-section-green px-3 py-1 text-xs font-semibold text-brand-deep">
              {batch.cropName}
            </span>
            <span className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-muted">
              {batch.category}
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-brand-deep sm:text-4xl">{batch.title}</h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted">{batch.description}</p>
          </div>

          <BatchImage
            src={batch.image}
            alt={`${batch.title}: ${batch.cropName} harvest from ${batch.farmName}`}
            className="aspect-[16/10] rounded-card border border-line"
            priority
          />

          <Card className="p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-brand-deep">Harvest facts</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Fact icon={MapPin} label="District" value={batch.district} />
              <Fact icon={CalendarDays} label="Harvest date" value={formatDate(batch.harvestDate)} />
              <Fact icon={Wallet} label="Price per kg" value={formatBdt(batch.pricePerKg)} />
              <Fact icon={Package} label="Minimum order" value={formatKg(batch.minOrderKg)} />
              <Fact icon={Truck} label="Delivery charge" value={formatBdt(batch.deliveryCharge)} />
              <Fact
                icon={Store}
                label="Available / total"
                value={`${formatKg(batch.availableKg)} / ${formatKg(batch.totalKg)}`}
              />
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-ink">Availability</span>
                <span className="tabular-nums text-muted">
                  {formatKg(batch.availableKg)} of {formatKg(batch.totalKg)} still available
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-label={`${batch.title} available harvest quantity`}
                aria-valuenow={batch.availableKg}
                aria-valuemin={0}
                aria-valuemax={batch.totalKg}
              >
                <div
                  className="h-full rounded-full bg-brand-primary"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-brand-deep">Meet the growing team</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-start gap-3">
                <Store className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <span className="block text-xs text-muted">Farm</span>
                  <span className="font-medium text-ink">{batch.farmName}</span>
                </span>
              </p>
              <p className="flex items-start gap-3">
                <UserRound className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <span className="block text-xs text-muted">Operator</span>
                  <span className="font-medium text-ink">{batch.operatorName}</span>
                </span>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  <span className="block text-xs text-muted">Farm district</span>
                  <span className="font-medium text-ink">{batch.district}</span>
                </span>
              </p>
            </div>
          </Card>
        </div>

        <Card className="h-fit p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-semibold text-brand-deep">Harvest summary</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Review the batch details before pre-ordering becomes available.
          </p>

          <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
            <SummaryRow label="Price per kg" value={formatBdt(batch.pricePerKg)} />
            <SummaryRow label="Minimum order" value={formatKg(batch.minOrderKg)} />
            <SummaryRow label="Delivery charge" value={formatBdt(batch.deliveryCharge)} />
            <SummaryRow label="Available" value={formatKg(batch.availableKg)} />
          </dl>

          <div
            className={`mt-5 rounded-control px-4 py-3 text-sm leading-relaxed ${
              availability.canOrder ? 'bg-section-green text-brand-deep' : 'bg-warning/10 text-warning'
            }`}
            role="note"
          >
            {availability.canOrder
              ? 'This batch is open. Pre-ordering will be enabled when online checkout is added in the next phase.'
              : availability.reason}
          </div>

          <Link
            href="/batches"
            prefetch={false}
            className={buttonStyles({ variant: 'secondary', className: 'mt-5 w-full' })}
          >
            Browse other harvests
          </Link>
        </Card>
      </div>
    </div>
  );
}

function Fact({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-control bg-cream p-3">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="mt-0.5 font-medium text-ink">{value}</p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold tabular-nums text-ink">{value}</dd>
    </div>
  );
}
