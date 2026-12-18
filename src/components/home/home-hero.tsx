'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { BadgeCheck, Bot, CalendarDays, CreditCard, Scale } from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { buttonStyles } from '@/components/ui/button';

const trustPoints = [
  { icon: BadgeCheck, label: 'Verified farmer groups' },
  { icon: CalendarDays, label: 'Seasonal batches' },
  { icon: Scale, label: 'Pre-order by kg' },
  { icon: CreditCard, label: 'SSLCommerz sandbox payment' },
  { icon: Bot, label: 'AI Harvest Assistant' },
] as const;

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1600&h=1200&q=80';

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
    <section className="overflow-hidden bg-cream">
      <div className="public-container pb-10 pt-10 sm:pb-14 sm:pt-14 lg:pb-16 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <div>
            <motion.p
              className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary"
              {...entrance(0)}
            >
              Farm-to-home marketplace
            </motion.p>
            <motion.h1
              className="mt-5 max-w-xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-brand-deep sm:text-5xl lg:text-6xl"
              {...entrance(0.05)}
            >
              From Farm Harvest
              <span className="block text-brand-primary">to Your Home</span>
            </motion.h1>
            <motion.p
              className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg"
              {...entrance(0.1)}
            >
              KrishiHaat connects you with verified farmer groups across Bangladesh. See the farm,
              district, harvest date, and price before you place a pre-order by kilogram.
            </motion.p>
            <motion.div className="mt-8 flex flex-wrap gap-3" {...entrance(0.15)}>
              <Link href="/batches" prefetch={false} className={buttonStyles({ size: 'lg' })}>
                Browse Harvest Batches
              </Link>
              <Link
                href="/about"
                prefetch={false}
                className={buttonStyles({ variant: 'secondary', size: 'lg' })}
              >
                About KrishiHaat
              </Link>
            </motion.div>
            <motion.p
              className="mt-6 text-sm leading-relaxed text-muted"
              {...entrance(0.2)}
            >
              Real harvest batches. Clear details. A calmer way to buy from the source.
            </motion.p>
          </div>

          <motion.div
            className="relative"
            {...(shouldReduceMotion
              ? { initial: false }
              : {
                  initial: { opacity: 0, y: 18 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.55, delay: 0.12, ease: 'easeOut' },
                })}
          >
            <div className="absolute -right-6 -top-6 hidden h-28 w-28 rounded-full bg-harvest/15 lg:block" aria-hidden="true" />
            <div className="absolute -bottom-5 -left-5 hidden h-36 w-36 rounded-[2.5rem] bg-brand-fresh/10 lg:block" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft sm:rounded-[2.5rem]">
              <div className="absolute inset-0 z-10 bg-gradient-to-t from-brand-deep/25 via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute -left-10 -top-10 z-10 h-32 w-32 rounded-full border border-white/30 bg-white/10 backdrop-blur-[2px]" aria-hidden="true" />
              <BatchImage
                src={HERO_IMAGE}
                alt="Green farm field rows under open sky in Bangladesh countryside"
                className="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]"
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
              />
              <div className="absolute bottom-4 left-4 right-4 z-20 sm:bottom-6 sm:left-6 sm:right-auto">
                <div className="max-w-xs rounded-2xl border border-white/30 bg-surface/92 p-4 shadow-soft backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-primary">Harvest note</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    Each listing shows the farm group, district, harvest date, and available kilograms before you order.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="mt-10 border-t border-line pt-6"
          {...(shouldReduceMotion
            ? { initial: false }
            : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.45, delay: 0.28 } })}
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-muted">Built for trust</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {trustPoints.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-line/80 bg-surface/70 px-4 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-section-green text-brand-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-ink">{label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
