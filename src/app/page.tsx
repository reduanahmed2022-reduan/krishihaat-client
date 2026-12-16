import { ShieldCheck, Sprout, Truck } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { BRAND } from '@/lib/constants';

const trustPoints = [
  { icon: ShieldCheck, label: 'Verified farmer groups' },
  { icon: Sprout, label: 'Traceable farm and district' },
  { icon: Truck, label: 'Delivery after harvest' },
] as const;

export default function HomePage() {
  return (
    <section className="public-container section-spacing">
      <Card className="overflow-hidden">
        <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.2fr_0.8fr] lg:p-16">
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full bg-section-green px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-deep">
              Foundation phase
            </span>
            <h1 className="text-4xl font-bold text-brand-deep sm:text-5xl lg:text-6xl">
              {BRAND.tagline}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              KrishiHaat connects city buyers with verified farmer groups before the crop is
              picked, so demand is clear and the harvest has a fair destination.
            </p>
            <ul className="grid gap-3 sm:grid-cols-3">
              {trustPoints.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2 text-sm text-ink">
                  <Icon className="h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-center rounded-card bg-section-green p-6">
            <div className="space-y-2 text-center">
              <p className="font-display text-3xl font-bold text-brand-deep">64 districts</p>
              <p className="text-sm text-muted">6 crop categories · One direct harvest</p>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}
