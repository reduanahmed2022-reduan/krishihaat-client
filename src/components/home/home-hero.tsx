'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { BadgeCheck, CalendarDays, LockKeyhole, ShoppingBasket, Sprout } from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { buttonStyles } from '@/components/ui/button';
import { formatBdt, formatKg } from '@/lib/format';

const trustPoints = [
  { icon: BadgeCheck, label: 'Verified farmer groups' },
  { icon: CalendarDays, label: 'Harvest pre-order' },
  { icon: LockKeyhole, label: 'Secure payment flow' },
  { icon: Sprout, label: 'AI Harvest Assistant' },
] as const;

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=1600&h=1200&q=80';

export function HomeHero() {
  const shouldReduceMotion = useReducedMotion();

  const entrance = (delay: number) =>
    shouldReduceMotion
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: 'easeOut' as const },
        };

  return (
    <section className="bg-cream">
      <div className="public-container pb-10 pt-12 sm:pb-14 sm:pt-16 lg:pb-16 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <motion.div {...entrance(0)} className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">
              Farm-to-home marketplace
            </p>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-brand-deep sm:text-5xl lg:text-[3.65rem]">
              Fresh harvest,
              <span className="block text-brand-primary">reserved with care.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              KrishiHaat connects you with verified farmer groups across Bangladesh. See the farm,
              district, harvest date, and price before you place a pre-order.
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
                Become an Operator
              </Link>
            </div>

            <div className="mt-10 border-t border-line pt-6">
              <ul className="grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                {trustPoints.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-start gap-3 text-ink">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-section-green text-brand-primary ring-1 ring-line">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="leading-snug">{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          <motion.div {...entrance(0.12)} className="relative">
            <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
              <BatchImage
                src={HERO_IMAGE}
                alt="Fresh vegetables and produce arranged at a local market"
                className="aspect-[4/5] w-full sm:aspect-[5/4]"
                priority
              />
            </div>

            <div className="absolute bottom-4 left-4 right-4 max-w-sm rounded-card border border-line/90 bg-surface/95 p-4 shadow-soft backdrop-blur sm:bottom-6 sm:left-auto sm:right-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-section-green text-brand-deep">
                  <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">
                    Seed harvest example
                  </p>
                  <p className="text-sm font-semibold text-ink">Rajshahi Himsagar Mango</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
                <span className="font-semibold tabular-nums text-brand-deep">{formatBdt(180)}/kg</span>
                <span className="text-muted">{formatKg(320)} available</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
