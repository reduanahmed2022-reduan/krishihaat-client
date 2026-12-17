import type { Metadata } from 'next';
import Link from 'next/link';

import { HomeHero } from '@/components/home/home-hero';
import { HowItWorks } from '@/components/home/how-it-works';
import { LatestHarvests } from '@/components/home/latest-harvests';
import { WhyBuyFromFarmers } from '@/components/home/why-buy-from-farmers';
import { buttonStyles } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Farm-to-home harvest pre-orders',
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <LatestHarvests />
      <HowItWorks />
      <WhyBuyFromFarmers />

      <section className="bg-brand-deep text-white">
        <div className="public-container flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between sm:py-14">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Ready to bring the harvest home?</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
              Explore open batches and choose a harvest that fits your table.
            </p>
          </div>
          <Link
            href="/batches"
            prefetch={false}
            className={buttonStyles({
              variant: 'accent',
              size: 'lg',
              className: 'self-start sm:self-auto',
            })}
          >
            Browse Harvests
          </Link>
        </div>
      </section>
    </>
  );
}
