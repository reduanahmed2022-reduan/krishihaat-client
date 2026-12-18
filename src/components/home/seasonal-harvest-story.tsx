import { Leaf, MapPinned, Sun } from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { MotionReveal } from '@/components/shared/motion-reveal';

const LARGE_IMAGE =
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&h=1500&q=80';
const SMALL_IMAGE =
  'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=900&h=700&q=80';

const notes = [
  { icon: Sun, text: 'Seasonal batches listed around real harvest timing.' },
  { icon: MapPinned, text: 'Farm group and district shown before you place an order.' },
  { icon: Leaf, text: 'Pre-order by kilogram with clear availability.' },
] as const;

export function SeasonalHarvestStory() {
  return (
    <section className="overflow-hidden bg-section-green/50">
      <div className="public-container section-spacing">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div className="grid grid-cols-12 gap-4">
            <MotionReveal className="col-span-12 sm:col-span-7">
              <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft">
                <BatchImage
                  src={LARGE_IMAGE}
                  alt="Fresh vegetables arranged after harvest at a local market"
                  className="aspect-[4/5] sm:aspect-[4/5]"
                  sizes="(max-width: 1024px) 100vw, 45vw"
                />
                <div className="absolute bottom-4 left-4 rounded-full bg-surface/92 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-deep shadow-soft backdrop-blur">
                  Seasonal harvest
                </div>
              </div>
            </MotionReveal>
            <MotionReveal className="col-span-12 sm:col-span-5 sm:pt-12" delay={0.08}>
              <div className="overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-soft">
                <BatchImage
                  src={SMALL_IMAGE}
                  alt="Farmer holding freshly harvested produce"
                  className="aspect-[4/3] sm:aspect-[3/4]"
                  sizes="(max-width: 1024px) 100vw, 30vw"
                />
              </div>
              <div className="mt-4 rounded-[1.5rem] border border-line bg-cream/80 p-5">
                <p className="text-sm font-semibold text-brand-deep">From field to listing</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Operators publish batches with real crop details so buyers can plan before harvest day.
                </p>
              </div>
            </MotionReveal>
          </div>

          <MotionReveal delay={0.06}>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">Seasonal story</p>
            <h2 className="mt-4 max-w-lg font-display text-3xl font-semibold leading-tight text-brand-deep sm:text-4xl">
              A marketplace shaped around the harvest, not the warehouse.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              KrishiHaat keeps the source visible. You can browse what is growing now, check the
              farm and district, and reserve the quantity you need while the batch is open.
            </p>
            <ul className="mt-8 space-y-4">
              {notes.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-brand-primary ring-1 ring-line">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="pt-1.5 text-sm leading-relaxed text-ink">{text}</span>
                </li>
              ))}
            </ul>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
