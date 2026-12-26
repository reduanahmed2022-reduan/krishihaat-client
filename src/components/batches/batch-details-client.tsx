'use client';

import { useEffect, useState } from 'react';

import { apiFetch } from '@/lib/api';
import { getBatchAvailability } from '@/lib/batch-status';
import { formatBdt, formatDate, formatKg } from '@/lib/format';
import type { Batch } from '@/types/public';
import { PreOrderPanel } from '@/components/batches/pre-order-panel';

interface BatchDetailsClientProps {
  id: string;
}

export function BatchDetailsClient({ id }: BatchDetailsClientProps) {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    if (!id) {
      setError('Invalid batch ID');
      setLoading(false);
      return () => {
        isCurrent = false;
      };
    }

    setLoading(true);
    setError(null);

    apiFetch<Batch>(`/api/batches/${id}`)
      .then((data) => {
        if (!isCurrent) return;
        setBatch(data);
        setLoading(false);
      })
      .catch(() => {
        if (!isCurrent) return;
        setError('Failed to load batch details');
        setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface/50 backdrop-blur p-8" aria-busy="true">
        <div className="max-w-2xl mx-auto text-center text-muted">Loading batch details...</div>
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div className="min-h-screen bg-surface/50 backdrop-blur p-8">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-2xl font-semibold text-brand-deep">Batch Not Found</p>
          <p className="text-muted/60 mb-6">
            The batch you are looking for does not exist or has been removed.
          </p>
          <button
            type="button"
            onClick={() => { window.location.href = '/batches'; }}
            className="px-6 py-3 rounded-xl font-medium text-white bg-brand-primary transition-colors hover:bg-brand-deep/90"
          >
            Browse All Batches
          </button>
        </div>
      </div>
    );
  }

  const available = Math.max(0, batch.availableKg);
  const total = Math.max(batch.totalKg, 0);
  const progress = total > 0 ? Math.min(100, Math.max(0, Math.round((available / total) * 100))) : 0;
  const availability = getBatchAvailability(batch);

  return (
    <div className="min-h-screen bg-surface/95">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white/95 rounded-2xl p-6 sm:p-8 shadow-soft">
            <div className="relative h-[400px] md:h-[500px] overflow-hidden rounded-xl">
              <img
                src={batch.image}
                alt={batch.title}
                className="object-cover w-full h-full"
                loading="eager"
              />
            </div>
            <div className="mt-6">
              <p className="text-sm font-medium text-muted">Description</p>
              <p className="mt-2 text-sm leading-relaxed text-ink sm:text-base">{batch.description}</p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/95 rounded-2xl p-6 sm:p-8 shadow-soft">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-primary">{batch.cropName} · {batch.category}</p>
                <h1 className="mt-2 text-2xl font-semibold text-brand-deep">{batch.title}</h1>
              </div>
              <span className="shrink-0 rounded-full border border-line bg-cream/60 px-3 py-1 text-xs font-medium text-muted">
                {availability.label}
              </span>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-muted">District</p>
                <p className="text-medium">{batch.district}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted">Harvest Date</p>
                <p className="text-medium">{formatDate(batch.harvestDate)}</p>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-muted">Price per kg</p>
                <p className="text-xl font-bold text-brand-deep">{formatBdt(batch.pricePerKg)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted">Minimum order</p>
                <p className="text-medium">{formatKg(batch.minOrderKg)}</p>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-muted">Delivery charge</p>
                <p className="text-medium">{formatBdt(batch.deliveryCharge)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted">Available / Total</p>
                <p className="text-medium">{formatKg(available)} / {formatKg(total)}</p>
              </div>
            </div>

            <div className="mb-6 rounded-control bg-section-green px-3 py-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-ink">Available quantity</span>
                <span className="tabular-nums text-muted">{formatKg(available)} of {formatKg(total)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={`${batch.title} available harvest quantity`} aria-valuenow={available} aria-valuemin={0} aria-valuemax={total}>
                <div className="h-full rounded-full bg-brand-primary" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="mb-6 rounded-control border border-line bg-cream/40 p-4">
              <p className="text-sm font-medium text-muted">Operator summary</p>
              <div className="mt-3 grid gap-2 text-sm">
                <p><span className="text-muted">Farm name:</span> <span className="font-medium text-ink">{batch.farmName}</span></p>
                <p><span className="text-muted">Operator name:</span> <span className="font-medium text-ink">{batch.operatorName}</span></p>
                <p><span className="text-muted">District:</span> <span className="font-medium text-ink">{batch.district}</span></p>
              </div>
            </div>

            <div className="pt-6 border-t border-line/40">
              <h3 className="text-base font-medium text-brand-deep mb-3">Pre-order by kilogram</h3>
              <PreOrderPanel batch={batch} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
