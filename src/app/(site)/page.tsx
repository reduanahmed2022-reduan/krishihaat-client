import type { Metadata } from 'next';
import Link from 'next/link';

import { HomeAboutPreview } from '@/components/home/home-about-preview';
import { HomeAiSection } from '@/components/home/home-ai-section';
import { HomeHero } from '@/components/home/home-hero';
import { HomeRoles } from '@/components/home/home-roles';
import { HowItWorks } from '@/components/home/how-it-works';
import { LatestHarvests } from '@/components/home/latest-harvests';
import { SeasonalHarvestStory } from '@/components/home/seasonal-harvest-story';
import { buttonStyles } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Farm-to-home harvest pre-orders',
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <LatestHarvests />
      <SeasonalHarvestStory />
      <HowItWorks />
      <HomeRoles />
      <HomeAiSection />
      <HomeAboutPreview />

      <section className="bg-brand-deep text-white">
        <div className="public-container flex flex-col gap-6 py-12 sm:flex-row sm:items-end sm:justify-between sm:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-fresh">Ready when the harvest is</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">
              Find the next harvest for your table.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              Browse open batches, see the real farm details, and place a pre-order by kilogram.
            </p>
          </div>
          <Link
            href="/batches"
            prefetch={false}
            className={buttonStyles({ variant: 'accent', size: 'lg', className: 'self-start sm:self-auto' })}
          >
            Browse Harvest Batches
          </Link>
        </div>
      </section>
    </>
  );
}
