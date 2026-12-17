import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, Ban, CreditCard, MapPinned, Sprout, TrendingUp } from 'lucide-react';

import { HowItWorks } from '@/components/home/how-it-works';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { PageHeading } from '@/components/shared/page-heading';
import { buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'About KrishiHaat',
  description: 'Why KrishiHaat connects city buyers with verified farmer groups before harvest.',
};

const problems = [
  'Produce often passes through several middlemen before it reaches a city home.',
  'Farmers receive a low price while buyers still pay more at the market.',
  'The farm, district and harvest story are usually lost along the way.',
  'Growers cannot see real demand until after the crop has been picked.',
] as const;

const preOrderBenefits = [
  'Farmers know demand before harvest and can plan with less uncertainty.',
  'Paid orders give the growing team a fairer destination for the crop.',
  'Buyers see the crop, farm, district, harvest date and price up front.',
  'Server-side quantities help prevent the same harvest from being oversold.',
] as const;

const trustPoints = [
  {
    icon: BadgeCheck,
    title: 'Operator verification',
    description:
      'Farmer groups register with a farm name and wait for admin verification before publishing batches.',
  },
  {
    icon: MapPinned,
    title: 'Traceable farm and district',
    description:
      'Each harvest carries its farm, operator, district and harvest date so the source stays visible.',
  },
  {
    icon: CreditCard,
    title: 'Secure online payment',
    description:
      'The platform is designed around validated online payment, with orders confirmed only after success.',
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="bg-section-green/70">
        <div className="public-container section-spacing">
          <PageHeading
            eyebrow="About KrishiHaat"
            title="A shorter path from field to home."
            description="KrishiHaat is a harvest pre-order platform that connects city buyers with verified farmer groups in Bangladesh before the crop is picked."
          />
        </div>
      </section>

      <section className="public-container section-spacing">
        <div className="grid gap-6 lg:grid-cols-2">
          <MotionReveal>
            <Card className="h-full p-6 sm:p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-danger/10 text-danger">
                <Ban className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-bold text-brand-deep">The middleman problem</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                A harvest can change hands many times before anyone sits down to eat it.
              </p>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink">
                {problems.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </MotionReveal>

          <MotionReveal delay={0.08}>
            <Card className="h-full p-6 sm:p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-section-green text-brand-deep">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-bold text-brand-deep">What harvest pre-orders change</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Asking buyers to choose before harvest turns a guess into a plan.
              </p>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-ink">
                {preOrderBenefits.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-fresh" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </MotionReveal>
        </div>
      </section>

      <HowItWorks />

      <section className="bg-section-green/70">
        <div className="public-container section-spacing">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-primary">
              Built for trust
            </p>
            <h2 className="mt-3 text-3xl font-bold text-brand-deep sm:text-4xl">
              Know who grew it and how it reaches you.
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {trustPoints.map(({ icon: Icon, title, description }, index) => (
              <MotionReveal key={title} delay={index * 0.06}>
                <Card className="h-full p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand-primary ring-1 ring-line">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
                </Card>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="public-container section-spacing">
        <Card className="flex flex-col items-start gap-6 bg-brand-deep p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div className="flex items-start gap-4">
            <Sprout className="mt-0.5 h-8 w-8 shrink-0 text-brand-fresh" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-bold">See what is growing right now.</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
                Browse open harvests and follow each batch back to its farm and district.
              </p>
            </div>
          </div>
          <Link
            href="/batches"
            prefetch={false}
            className={buttonStyles({ variant: 'accent', size: 'lg', className: 'self-start sm:self-auto' })}
          >
            Browse Harvests
          </Link>
        </Card>
      </section>
    </>
  );
}
