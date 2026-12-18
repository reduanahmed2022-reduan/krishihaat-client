import Link from 'next/link';
import { Leaf } from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { buttonStyles } from '@/components/ui/button';

const FARM_IMAGE =
  'https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?auto=format&fit=crop&w=1200&h=1500&q=80';

export function HomeAboutPreview() {
  return (
    <section className="public-container section-spacing">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <MotionReveal className="relative">
          <div className="absolute -left-4 top-8 hidden h-24 w-24 rounded-full bg-harvest/15 lg:block" aria-hidden="true" />
          <div className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft">
            <BatchImage
              src={FARM_IMAGE}
              alt="Farmer working in a green field during harvest season"
              className="aspect-[4/5]"
              sizes="(max-width: 1024px) 100vw, 45vw"
            />
          </div>
        </MotionReveal>
        <MotionReveal delay={0.06}>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">About KrishiHaat</p>
          <h2 className="mt-4 max-w-xl font-display text-3xl font-semibold leading-tight text-brand-deep sm:text-4xl">
            A shorter, clearer path from farm to home.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
            KrishiHaat is a harvest pre-order marketplace for Bangladesh. It helps buyers see who
            grew the crop, where it comes from, and when it is ready before placing an order.
          </p>
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-cream/60 p-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-section-green text-brand-primary">
              <Leaf className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-sm leading-relaxed text-ink">
              The goal is simple: make harvest buying more transparent for buyers and more planned for farmer groups.
            </p>
          </div>
          <div className="mt-8">
            <Link href="/about" prefetch={false} className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
              Learn About KrishiHaat
            </Link>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
