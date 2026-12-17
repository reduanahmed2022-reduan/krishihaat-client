'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { BadgeCheck, LockKeyhole, ShoppingBasket, Truck } from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { buttonStyles } from '@/components/ui/button';
import { formatBdt, formatKg } from '@/lib/format';

const trustPoints = [
  { icon: BadgeCheck, label: 'Verified farmer groups' },
  { icon: LockKeyhole, label: 'Secure online payment' },
  { icon: Truck, label: 'Farm-to-home delivery' },
] as const;

export function HomeHero() {
  const shouldReduceMotion = useReducedMotion();

  const entrance = (delay: number) =>
    shouldReduceMotion
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay, ease: 'easeOut' as const },
        };

  return (
    <section className="bg-gradient-to-b from-section-green/80 to-cream">
      <div className="public-container py-14 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div {...entrance(0)} className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-primary/20 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-deep">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-fresh" aria-hidden="true" />
              Verified farmer groups · Pre-order harvest
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.12] text-brand-deep sm:text-5xl lg:text-[3.5rem]">
              Pre-order this season&apos;s harvest, straight from the farmer.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Know the farm, district, harvest date and price before you buy. KrishiHaat brings the
              harvest to your table with a fair destination for the grower.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/batches" prefetch={false} className={buttonStyles({ size: 'lg' })}>
                Browse Harvests
              </Link>
              <Link
                href="/register"
                prefetch={false}
                className={buttonStyles({ variant: 'secondary', size: 'lg' })}
              >
                Sell Your Harvest
              </Link>
            </div>

            <ul className="mt-10 grid gap-3 text-sm sm:grid-cols-3">
              {trustPoints.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2 text-ink">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-brand-primary ring-1 ring-line">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="leading-snug">{label}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div {...entrance(0.12)} className="relative px-2 pb-20 sm:px-0 sm:pb-24">
            <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
              <BatchImage
                src="/images/hero-harvest.svg"
                alt="Sunlit mango harvest with a woven basket of fresh produce"
                className="aspect-[5/4] w-full"
                priority
              />
            </div>

            <div className="absolute bottom-0 left-6 right-6 max-w-sm rounded-card border border-line bg-white/95 p-4 shadow-soft backdrop-blur sm:left-auto sm:right-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-section-green text-brand-deep">
                  <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                    Example harvest
                  </p>
                  <p className="text-sm font-semibold text-ink">Rajshahi Himsagar Mango</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
                <span className="font-semibold tabular-nums text-brand-deep">
                  {formatBdt(120)}/kg
                </span>
                <span className="text-muted">{formatKg(1840)} available</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
