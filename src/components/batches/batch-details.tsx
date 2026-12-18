'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  MapPin,
  Package,
  Store,
  Truck,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import { PreOrderPanel } from '@/components/batches/pre-order-panel';
import { BatchImage } from '@/components/shared/batch-image';
import { BatchDetailsSkeleton } from '@/components/shared/batch-details-skeleton';
import { ErrorState } from '@/components/shared/error-state';
import { FarmNotFound } from '@/components/shared/farm-not-found';
import { OrganicBadge } from '@/components/shared/organic-badge';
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
        if (error instanceof ApiRequestError && error.status === 404) {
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
        description="It may no longer be listed. Browse the open batches for what is available now."
        showBatchesLink
      />
    );
  }

  if (state.status === 'error') {
    return (
      <div className="public-container section-spacing">
        <ErrorState message={state.message} onRetry={() => setRetryCount((count) => count + 1)} />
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
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href="/" prefetch={false} className="hover:text-brand-primary">Home</Link>
        <span aria-hidden="true" className="text-line">/</span>
        <Link href="/batches" prefetch={false} className="hover:text-brand-primary">Harvest Batches</Link>
        <span aria-hidden="true" className="text-line">/</span>
        <span className="text-ink">{batch.title}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        <div>
          <Card className="overflow-hidden border-line bg-surface p-3 sm:p-4">
            <div className="relative overflow-hidden rounded-[1.25rem] bg-section-green/30">
              <BatchImage
                src={batch.image}
                alt={`${batch.title}: ${batch.cropName} harvest from ${batch.farmName}`}
                className="aspect-[4/4.6] sm:aspect-[4/4.2]"
                priority
              />
              <div className="absolute left-4 top-4">
                <OrganicBadge />
              </div>
            </div>
            <div className="mt-3 flex gap-3">
              <div className="w-20 overflow-hidden rounded-control border-2 border-brand-primary bg-surface p-0.5 sm:w-24">
                <BatchImage
                  src={batch.image}
                  alt={`${batch.title} thumbnail`}
                  className="aspect-square rounded-[10px]"
                />
              </div>
            </div>
          </Card>

          <Card className="mt-6 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-brand-deep">Batch details</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Real harvest information from the listing. No ratings, reviews, or promotional claims.
            </p>
            <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <Detail label="Crop" value={batch.cropName} />
              <Detail label="Category" value={batch.category} />
              <Detail label="Farm / group" value={batch.farmName} />
              <Detail label="Operator" value={batch.operatorName} />
              <Detail label="District" value={batch.district} />
              <Detail label="Harvest date" value={formatDate(batch.harvestDate)} />
              <Detail label="Total quantity" value={formatKg(batch.totalKg)} />
              <Detail label="Available quantity" value={formatKg(batch.availableKg)} />
              <Detail label="Minimum order" value={formatKg(batch.minOrderKg)} />
              <Detail label="Price per kg" value={formatBdt(batch.pricePerKg)} />
              <Detail label="Delivery charge" value={formatBdt(batch.deliveryCharge)} />
              <Detail label="Status" value={availability.label} />
            </dl>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          <Card className="p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-primary">{batch.category}</p>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-brand-deep sm:text-4xl">{batch.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-2"><Store className="h-4 w-4 text-brand-primary" aria-hidden="true" />{batch.farmName}</span>
              <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-primary" aria-hidden="true" />{batch.district}</span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="text-2xl font-semibold tabular-nums text-brand-deep">{formatBdt(batch.pricePerKg)}</p>
              <p className="text-sm text-muted">per kg</p>
              <StatusBadge batch={batch} />
            </div>

            <p className="mt-5 text-base leading-relaxed text-muted">{batch.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Fact icon={CalendarDays} label="Harvest date" value={formatDate(batch.harvestDate)} />
              <Fact icon={Package} label="Available" value={`${formatKg(batch.availableKg)} of ${formatKg(batch.totalKg)}`} />
              <Fact icon={Wallet} label="Minimum order" value={formatKg(batch.minOrderKg)} />
              <Fact icon={Truck} label="Delivery charge" value={formatBdt(batch.deliveryCharge)} />
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-ink">Availability</span>
                <span className="tabular-nums text-muted">{formatKg(batch.availableKg)} available</span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-label={`${batch.title} available harvest quantity`}
                aria-valuenow={batch.availableKg}
                aria-valuemin={0}
                aria-valuemax={batch.totalKg}
              >
                <div className="h-full rounded-full bg-brand-primary" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <InfoChip label="Organic" />
              <InfoChip label={batch.category} />
              <InfoChip label={batch.district} />
              <InfoChip label={`Harvest: ${formatDate(batch.harvestDate)}`} />
              <InfoChip label={availability.label} />
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-brand-deep">Pre-order this harvest</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Reserve your quantity by kilogram. Payment is confirmed only after SSLCommerz validation.
            </p>
            <PreOrderPanel batch={batch} />
            <Link href="/batches" prefetch={false} className={buttonStyles({ variant: 'ghost', className: 'mt-4 w-full' })}>
              Back to Harvest Batches
            </Link>
          </Card>
        </div>
      </div>

      <Card className="mt-8 p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-brand-deep">From the growing team</h2>
        <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <Store className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
            <div><p className="text-xs text-muted">Farm / group</p><p className="mt-0.5 font-medium text-ink">{batch.farmName}</p></div>
          </div>
          <div className="flex items-start gap-3">
            <UserRound className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
            <div><p className="text-xs text-muted">Operator</p><p className="mt-0.5 font-medium text-ink">{batch.operatorName}</p></div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
            <div><p className="text-xs text-muted">District</p><p className="mt-0.5 font-medium text-ink">{batch.district}</p></div>
          </div>
        </div>
      </Card>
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

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-line/70 pb-3 last:border-b-0 last:pb-0">
      <dt className="text-xs font-medium uppercase tracking-[0.08em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{value}</dd>
    </div>
  );
}

function InfoChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-medium text-brand-deep">
      {label}
    </span>
  );
}
