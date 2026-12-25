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
  compact?: boolean;
}

export function BatchCard({ batch, compact = false }: BatchCardProps) {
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
            className={compact ? 'aspect-[4/3.2]' : 'aspect-[4/3]'}
            imageClassName={shouldReduceMotion ? undefined : 'transition-transform duration-300 group-hover:scale-[1.04]'}
          />
          <div className={compact ? 'absolute left-2.5 top-2.5' : 'absolute left-3 top-3'}>
            <OrganicBadge />
          </div>
          <div className={compact ? 'absolute right-2.5 top-2.5' : 'absolute right-3 top-3'}>
            <StatusBadge batch={batch} />
          </div>
        </div>

        <div className={compact ? 'flex flex-1 flex-col p-3.5' : 'flex flex-1 flex-col p-5'}>
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-primary">{batch.cropName}</p>
            {!compact && (
              <p className="shrink-0 rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[11px] font-medium text-muted">{batch.category}</p>
            )}
          </div>
          <h3 className={compact ? 'mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-ink' : 'mt-2 line-clamp-2 text-lg font-semibold text-ink'}>{batch.title}</h3>
          <div className={compact ? 'mt-2 space-y-1.5 text-[12px] text-muted' : 'mt-3 space-y-2 text-sm text-muted'}>
            <p className="flex items-start gap-1.5">
              <MapPin className={compact ? 'mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary' : 'mt-0.5 h-4 w-4 shrink-0 text-brand-primary'} aria-hidden="true" />
              <span className="line-clamp-1">{batch.farmName} · {batch.district}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <CalendarDays className={compact ? 'h-3.5 w-3.5 shrink-0 text-brand-primary' : 'h-4 w-4 shrink-0 text-brand-primary'} aria-hidden="true" />
              <span>Harvest {formatDate(batch.harvestDate)}</span>
            </p>
          </div>
          {!compact && (
            <div className="mt-4 rounded-control bg-section-green px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
                <span className="font-medium text-ink">Available</span>
                <span className="tabular-nums text-muted">{formatKg(batch.availableKg)} of {formatKg(batch.totalKg)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={`${batch.title} available harvest quantity`} aria-valuenow={batch.availableKg} aria-valuemin={0} aria-valuemax={batch.totalKg}>
                <div className="h-full rounded-full bg-brand-primary" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <div className={compact ? 'mt-3 flex items-end justify-between gap-2' : 'mt-4'}>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">{compact ? 'Price' : 'Price per kg'}</p>
              <p className={compact ? 'mt-0.5 font-display text-lg font-bold leading-tight text-brand-deep tabular-nums' : 'mt-1 font-display text-xl font-bold text-brand-deep tabular-nums'}>
                {formatBdt(batch.pricePerKg)}
                <span className={compact ? 'ml-1 text-[11px] font-medium text-muted' : 'hidden'}>/kg</span>
              </p>
            </div>
            {compact && <span className="shrink-0 rounded-full border border-line bg-cream/60 px-2 py-1 text-[10px] font-medium text-muted">{formatKg(batch.availableKg)} left</span>}
          </div>
          <div className={compact ? 'mt-auto pt-3.5' : 'mt-auto pt-5'}>
            {!availability.canOrder && !compact && (
              <div className="mb-3 space-y-1">
                <button type="button" disabled aria-describedby={`order-reason-${batch.id}`} className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'w-full' })}>Pre-order unavailable</button>
                <p id={`order-reason-${batch.id}`} className="text-xs leading-relaxed text-muted">{availability.reason}</p>
              </div>
            )}
            <Link href={detailsHref} prefetch={false} className={buttonStyles({ variant: 'primary', size: 'sm', className: 'w-full' })}>View Details</Link>
          </div>
        </div>
      </Card>
    </motion.article>
  );
}

