import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, CreditCard, MapPinned, Sprout, Users } from 'lucide-react';

import { HowItWorks } from '@/components/home/how-it-works';
import { BatchImage } from '@/components/shared/batch-image';
import { MotionReveal } from '@/components/shared/motion-reveal';
import { PageHeading } from '@/components/shared/page-heading';
import { buttonStyles } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'About KrishiHaat',
  description: 'How KrishiHaat connects buyers with verified farmer groups for harvest pre-orders in Bangladesh.',
};

const STORY_IMAGE =
  'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=1200&h=1500&q=80';
const FIELD_IMAGE =
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1200&h=900&q=80';

const values = [
  {
    icon: BadgeCheck,
    title: 'Verified farmer groups',
    description: 'Operator accounts are reviewed by admin before they can publish harvest batches.',
  },
  {
    icon: MapPinned,
    title: 'Traceable harvest details',
    description: 'Each batch shows crop, farm group, district, harvest date, price, and available quantity.',
  },
  {
    icon: CreditCard,
    title: 'Validated payment flow',
    description: 'Orders move forward only after SSLCommerz payment validation confirms the transaction.',
  },
] as const;

const roles = [
  { icon: Users, title: 'Buyer', text: 'Browses open batches, pre-orders by kilogram, and tracks orders and payments.' },
  { icon: Sprout, title: 'Farmer Group / Operator', text: 'Lists harvest batches, manages batch status, and views buyer orders for their batches.' },
  { icon: BadgeCheck, title: 'Admin', text: 'Manages crops, reviews operator verification, and monitors batches and transactions.' },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="overflow-hidden bg-cream">
        <div className="public-container section-spacing">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-center">
            <MotionReveal>
              <PageHeading
                eyebrow="About KrishiHaat"
                title="A clearer path from field to home."
                description="KrishiHaat is a harvest pre-order marketplace that connects city buyers with verified farmer groups in Bangladesh before the crop is picked."
              />
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
                The platform makes harvest details visible: who is growing the crop, where it comes
                from, when it is expected, and how much is available to reserve.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/batches" prefetch={false} className={buttonStyles({ size: 'lg' })}>
                  Browse Harvest Batches
                </Link>
                <Link href="/ai-assistant" prefetch={false} className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                  Try AI Assistant
                </Link>
              </div>
            </MotionReveal>

            <MotionReveal className="relative" delay={0.08}>
              <div className="absolute -right-4 -top-4 hidden h-24 w-24 rounded-full bg-harvest/15 lg:block" aria-hidden="true" />
              <div className="absolute -bottom-5 left-8 hidden h-28 w-28 rounded-[2rem] bg-brand-fresh/10 lg:block" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft sm:rounded-[2.5rem]">
                <BatchImage
                  src={STORY_IMAGE}
                  alt="Farmer carrying harvested produce in a field"
                  className="aspect-[4/5]"
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                />
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      <section className="public-container section-spacing">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <MotionReveal>
            <div className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft">
              <BatchImage
                src={FIELD_IMAGE}
                alt="Green crop field rows ready for harvest"
                className="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </MotionReveal>
          <MotionReveal delay={0.06}>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">Why it matters</p>
            <h2 className="mt-4 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">
              Better visibility for buyers and farmers.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted">
              Traditional selling can hide where food comes from and make demand hard to predict.
              KrishiHaat uses harvest pre-orders to make the process more transparent: buyers see
              real batch details, and farmer groups can see demand before harvest.
            </p>
            <div className="mt-8 grid gap-4">
              {values.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex gap-4 rounded-2xl border border-line bg-cream/50 p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-brand-primary ring-1 ring-line">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-brand-deep">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </MotionReveal>
        </div>
      </section>

      <HowItWorks />

      <section className="bg-section-green/50">
        <div className="public-container section-spacing">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">Roles in the platform</p>
            <h2 className="mt-4 font-display text-3xl font-semibold text-brand-deep sm:text-4xl">Clear roles, simple flow.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {roles.map(({ icon: Icon, title, text }, index) => (
              <MotionReveal key={title} delay={index * 0.06}>
                <Card className="h-full p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-brand-primary ring-1 ring-line">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-brand-deep">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                </Card>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      <section className="public-container section-spacing">
        <Card className="flex flex-col items-start gap-6 bg-brand-deep p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-fresh">See what is growing</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">Browse real open harvest batches.</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
              Every listing includes farm, district, harvest date, price, and availability.
            </p>
          </div>
          <Link href="/batches" prefetch={false} className={buttonStyles({ variant: 'accent', size: 'lg', className: 'self-start sm:self-auto' })}>
            Browse Harvest Batches
          </Link>
        </Card>
      </section>
    </>
  );
}
