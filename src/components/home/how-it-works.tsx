import { CalendarCheck, Scale, Search, ShieldCheck } from 'lucide-react';

import { MotionReveal } from '@/components/shared/motion-reveal';
import { Card } from '@/components/ui/card';

const steps = [
  {
    icon: Search,
    title: 'Choose a harvest',
    description: 'Compare open batches by crop, district, harvest date, and price per kilogram.',
  },
  {
    icon: Scale,
    title: 'Pre-order by kg',
    description: 'Select the quantity you need. Minimum order and available kilograms are shown clearly.',
  },
  {
    icon: ShieldCheck,
    title: 'Pay securely',
    description: 'Complete payment through SSLCommerz sandbox checkout. An order is confirmed only after server-side verification.',
  },
  {
    icon: CalendarCheck,
    title: 'Track your order',
    description: 'After confirmation, follow order and payment status from your dashboard.',
  },
] as const;

export function HowItWorks() {
  return (
    <section className="bg-surface">
      <div className="public-container section-spacing">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">
            How KrishiHaat works
          </p>
          <h2 className="mt-4 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">
            Simple steps, clear harvest details.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            From browsing a real batch to placing a pre-order, every step stays visible.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <MotionReveal key={title} delay={index * 0.06}>
              <Card className="relative h-full border-line/80 bg-cream/35 p-6 transition-shadow duration-200 hover:shadow-soft">
                <span className="inline-flex rounded-full bg-section-green px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-primary">
                  Step {index + 1}
                </span>
                <span className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-brand-primary ring-1 ring-line">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-brand-deep">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
              </Card>
            </MotionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
