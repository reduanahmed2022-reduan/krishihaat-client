import { Scale, Search, ShieldCheck, Truck } from 'lucide-react';

import { MotionReveal } from '@/components/shared/motion-reveal';
import { Card } from '@/components/ui/card';

const steps = [
  {
    icon: Search,
    title: 'Choose a Harvest',
    description: 'Compare open batches by crop, district, harvest date and price per kilogram.',
  },
  {
    icon: Scale,
    title: 'Pre-order in kg',
    description: 'Pick the quantity you need, with the minimum order shown clearly up front.',
  },
  {
    icon: ShieldCheck,
    title: 'Pay Securely',
    description: 'Complete an online payment and receive a confirmed order after validation.',
  },
  {
    icon: Truck,
    title: 'Get It Delivered After Harvest',
    description: 'The farmer picks at harvest time, then the batch moves from farm to your door.',
  },
] as const;

export function HowItWorks() {
  return (
    <section className="public-container section-spacing">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">
          Simple by design
        </p>
        <h2 className="mt-3 text-3xl font-bold text-brand-deep sm:text-4xl">
          How KrishiHaat Works
        </h2>
        <p className="mt-3 text-muted">
          Four clear steps from a field in Bangladesh to a fresher, more traceable kitchen.
        </p>
      </div>

      <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-line lg:block"
          aria-hidden="true"
        />
        {steps.map(({ icon: Icon, title, description }, index) => (
          <MotionReveal key={title} delay={index * 0.06}>
            <Card className="relative h-full p-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-line bg-section-green text-brand-deep">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-harvest">
                Step {index + 1}
              </p>
              <h3 className="mt-2 text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </Card>
          </MotionReveal>
        ))}
      </div>
    </section>
  );
}
