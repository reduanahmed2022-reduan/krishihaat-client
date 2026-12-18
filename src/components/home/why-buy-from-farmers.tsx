import { BadgeCheck, Handshake, MapPin, Wallet } from 'lucide-react';

import { BatchImage } from '@/components/shared/batch-image';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { Card } from '@/components/ui/card';

const reasons = [
  {
    icon: Wallet,
    title: 'A fairer price for the grower',
    description: 'Pre-orders give farmers a clear demand signal before they pick and sell.',
  },
  {
    icon: MapPin,
    title: 'A farm you can trace',
    description: 'Every batch shows its farm, operator and district, not just a generic label.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified growing partners',
    description: 'Farmer groups are reviewed before they can publish a harvest batch.',
  },
  {
    icon: Handshake,
    title: 'Less guesswork for everyone',
    description: 'Buyers know what is coming; farmers know how much to bring to market.',
  },
] as const;

const FARM_IMAGE =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&h=900&q=80';

export function WhyBuyFromFarmers() {
  return (
    <section className="bg-section-green/60">
      <div className="public-container section-spacing">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <MotionReveal className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">
              Why buy from farmers
            </p>
            <h2 className="font-display text-3xl font-semibold text-brand-deep sm:text-4xl">
              Fresher produce, with a story you can follow.
            </h2>
            <p className="leading-relaxed text-muted">
              A shorter path between field and home means less uncertainty for the farmer and a
              clearer choice for your family. KrishiHaat keeps the details visible at every step.
            </p>
            <div className="overflow-hidden rounded-[24px] border border-line bg-white shadow-soft">
              <BatchImage
                src={FARM_IMAGE}
                alt="Green farmland rows under open sky"
                className="aspect-[4/3] w-full"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-card border border-line bg-surface p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">What you see</p>
                <p className="mt-2 text-sm text-ink">Farm, district, harvest date, price, and available quantity.</p>
              </div>
              <div className="rounded-card border border-line bg-surface p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary">How it works</p>
                <p className="mt-2 text-sm text-ink">Pre-order from verified operators with clear batch details.</p>
              </div>
            </div>
          </MotionReveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {reasons.map(({ icon: Icon, title, description }, index) => (
              <MotionReveal key={title} delay={index * 0.06}>
                <Card className="h-full p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-section-green text-brand-primary ring-1 ring-line">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
                </Card>
              </MotionReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
