'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, MapPin } from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { OrganicBadge } from '@/components/shared/organic-badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getBatchAvailability } from '@/lib/batch-status';
import { formatBdt, formatDate, formatKg } from '@/lib/format';
import type { Batch } from '@/types/public';

interface BatchCardProps {
  batch: Batch;
}

export function BatchCard({ batch }: BatchCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const availability = getBatchAvailability(batch);
  const progress =
    batch.totalKg > 0
      ? Math.min(100, Math.max(0, Math.round((batch.availableKg / batch.totalKg) * 100)))
      : 0;
  const detailsHref = `/batches/${encodeURIComponent(batch.id)}`;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="group h-full"
    >
      <Card className="flex h-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md">
        <div className="relative">
          <BatchImage
            src={batch.image}
            alt={`${batch.title}: ${batch.cropName} harvest from ${batch.farmName}`}
            className="aspect-[4/3]"
            imageClassName={shouldReduceMotion ? undefined : 'transition-transform duration-300 group-hover:scale-[1.04]'}
          />
          <div className="absolute left-3 top-3">
            <OrganicBadge />
          </div>
          <div className="absolute right-3 top-3">
            <StatusBadge batch={batch} />
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
              {batch.cropName}
            </p>
            <p className="shrink-0 rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[11px] font-medium text-muted">
              {batch.category}
            </p>
          </div>
          <h3 className="mt-2 line-clamp-2 text-lg font-semibold text-ink">{batch.title}</h3>

          <div className="mt-3 space-y-2 text-sm text-muted">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span className="line-clamp-1">
                {batch.farmName} · {batch.district}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>Harvest {formatDate(batch.harvestDate)}</span>
            </p>
          </div>

          <div className="mt-4 rounded-control bg-section-green px-3 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
              <span className="font-medium text-ink">Available</span>
              <span className="tabular-nums text-muted">
                {formatKg(batch.availableKg)} of {formatKg(batch.totalKg)}
              </span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-label={`${batch.title} available harvest quantity`}
              aria-valuenow={batch.availableKg}
              aria-valuemin={0}
              aria-valuemax={batch.totalKg}
            >
              <div className="h-full rounded-full bg-brand-primary" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">Price per kg</p>
            <p className="mt-1 font-display text-xl font-bold text-brand-deep tabular-nums">
              {formatBdt(batch.pricePerKg)}
            </p>
          </div>

          <div className="mt-auto pt-5">
            {!availability.canOrder && (
              <div className="mb-3 space-y-1">
                <button
                  type="button"
                  disabled
                  aria-describedby={`order-reason-${batch.id}`}
                  className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                >
                  Pre-order unavailable
                </button>
                <p id={`order-reason-${batch.id}`} className="text-xs leading-relaxed text-muted">
                  {availability.reason}
                </p>
              </div>
            )}
            <Link
              href={detailsHref}
              prefetch={false}
              className={buttonStyles({ variant: 'primary', size: 'sm', className: 'w-full' })}
            >
              View Details
            </Link>
          </div>
        </div>
      </Card>
    </motion.article>
  );
}
