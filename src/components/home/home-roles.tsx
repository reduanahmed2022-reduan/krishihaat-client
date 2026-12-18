import { ShieldCheck, ShoppingBasket, Store } from 'lucide-react';

import { MotionReveal } from '@/components/shared/motion-reveal';
import { Card } from '@/components/ui/card';

const roles = [
  {
    icon: ShoppingBasket,
    title: 'Buyer',
    description: 'Browse open harvest batches, place a pre-order by kilogram, and track order and payment status from the buyer dashboard.',
  },
  {
    icon: Store,
    title: 'Farmer Group / Operator',
    description: 'Create and manage harvest batches after admin verification, with clear batch status and buyer order details.',
  },
  {
    icon: ShieldCheck,
    title: 'Admin',
    description: 'Manage crops, review operator verification, and monitor platform batches and transactions through the admin dashboard.',
  },
] as const;

export function HomeRoles() {
  return (
    <section className="public-container section-spacing">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">Built for every role</p>
        <h2 className="mt-4 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">
          One marketplace, clear responsibilities.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted">
          KrishiHaat keeps the flow simple for buyers, farmer groups, and admins.
        </p>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {roles.map(({ icon: Icon, title, description }, index) => (
          <MotionReveal key={title} delay={index * 0.06}>
            <Card className="h-full p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-section-green text-brand-primary ring-1 ring-line">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-brand-deep">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
            </Card>
          </MotionReveal>
        ))}
      </div>
    </section>
  );
}
