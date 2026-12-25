'use client';

import { useEffect, useState, type ChangeEvent } from 'react';

import { apiFetch } from '@/lib/api';
import type { Batch } from '@/types/public';
import { PreOrderPanel } from '@/components/batches/pre-order-panel';

interface BatchDetailsClientProps {
  id: string;
}

export function BatchDetailsClient({ id }: BatchDetailsClientProps) {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const maxQuantity = batch ? (batch.availableKg > 0 ? batch.availableKg : batch.totalKg) : 1;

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

  const handleQuantityChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(1, Math.min(maxQuantity, Number(event.target.value)));
    setQuantity(value);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface/50 backdrop-blur p-8" aria-busy="true">
        <div className="max-w-2xl mx-auto text-center text-muted">Loading batch details…</div>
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
            className="px-6 py-3 rounded-xl font-medium text-white transition-colors hover:bg-brand-deep/90"
          >
            Browse All Batches
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface/95">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white/95 rounded-2xl p-6 sm:p-8 shadow-soft">
            <div className="relative h-[400px] md:h-[500px] overflow-hidden rounded-xl">
              <img
                src={batch.image}
                alt={batch.title}
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-[1.05]"
                loading="eager"
              />
            </div>
            <div className="mt-4 text-sm text-muted">
              <p className="font-medium">{batch.farmName}</p>
              <p className="text-muted/60">{batch.district}</p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/95 rounded-2xl p-6 sm:p-8 shadow-soft">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold text-brand-deep">{batch.title}</h1>
              <span className="text-sm font-medium text-muted">
                {batch.status?.toUpperCase() ?? 'OPEN'}
              </span>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-muted">Crop</p>
              <p className="text-2xl font-bold text-brand-deep">{batch.cropName}</p>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-muted">Category</p>
              <span className="text-sm font-medium text-brand-deep">{batch.category}</span>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-sm font-medium text-muted">Farmer Group</p>
                <p className="text-medium">{batch.farmName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted">District</p>
                <p className="text-medium">{batch.district}</p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-muted">Harvest Date</p>
              <p className="text-medium">{batch.harvestDate}</p>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-muted">Available Quantity</p>
              <div className="mt-2">
                <input
                  type="number"
                  min={1}
                  max={maxQuantity}
                  value={quantity}
                  onChange={handleQuantityChange}
                  className="w-full px-4 py-3 rounded-xl border border-line focus:border-brand-primary"
                />
                <p className="text-xs text-muted/60 mt-1">Max available: {maxQuantity} kg</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm font-medium text-muted">Price per kg</p>
              <p className="text-3xl font-bold text-brand-deep">{batch.pricePerKg} BDT</p>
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
