import { BadgeCheck, Handshake, MapPin, Wallet } from 'lucide-react';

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

export function WhyBuyFromFarmers() {
  return (
    <section className="bg-section-green/70">
      <div className="public-container section-spacing">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <MotionReveal className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">
              Why buy from farmers
            </p>
            <h2 className="text-3xl font-bold text-brand-deep sm:text-4xl">
              Fresher produce, with a story you can follow.
            </h2>
            <p className="leading-relaxed text-muted">
              A shorter path between field and home means less uncertainty for the farmer and a
              clearer choice for your family. KrishiHaat keeps the details visible at every step.
            </p>
          </MotionReveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {reasons.map(({ icon: Icon, title, description }, index) => (
              <MotionReveal key={title} delay={index * 0.06}>
                <Card className="h-full p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-primary ring-1 ring-line">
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
