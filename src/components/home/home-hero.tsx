'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { BadgeCheck, CalendarDays, CreditCard, Scale } from 'lucide-react';

const HERO_BACKGROUND = {
  backgroundImage: "url('/hero-harvest-basket.webp')",
} as const;

const floatingCards = [
  {
    icon: BadgeCheck,
    title: 'Verified farmer groups',
    detail: 'Reviewed by admin before listing',
    position: 'lg:left-[54%] lg:top-[7%]',
    iconClass: 'bg-[#E7F2DC] text-[#3E771F]',
  },
  {
    icon: CalendarDays,
    title: 'Harvest date clarity',
    detail: 'Know the harvest day up front',
    position: 'lg:bottom-[30%] lg:left-[38%] xl:bottom-[24%] xl:left-[40%]',
    iconClass: 'bg-[#FDF1D2] text-[#A9780F]',
  },
  {
    icon: Scale,
    title: 'Pre-order by kg',
    detail: 'Reserve the exact amount you need',
    position: 'lg:right-[3%] lg:top-1/2 lg:-translate-y-1/2',
    iconClass: 'bg-[#E7F2DC] text-[#3E771F]',
  },
] as const;

const trustPoints = [
  { icon: BadgeCheck, label: 'Verified farmer groups', detail: 'Admin-reviewed operators' },
  { icon: CalendarDays, label: 'Harvest date clarity', detail: 'Shown on every batch' },
  { icon: Scale, label: 'Pre-order by kg', detail: 'Order the exact kilograms' },
  { icon: CreditCard, label: 'Stripe test payments', detail: 'Verified on our server' },
] as const;

export function HomeHero() {
  const shouldReduceMotion = useReducedMotion();
  const entrance = (delay: number) =>
    shouldReduceMotion
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: 'easeOut' as const },
        };

  return (
    <>
      <section
        aria-labelledby="home-hero-heading-mobile"
        className="mx-auto w-full max-w-[1280px] overflow-hidden bg-[#FBF7EE] lg:hidden"
      >
        <div className="relative h-[320px] overflow-hidden sm:h-[420px]">
          <img
            src="/hero-harvest-basket.webp"
            alt="Fresh harvest basket with vegetables from local farms"
            className="h-full w-full object-cover object-[center_38%] sm:object-[center_42%]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FBF7EE]/20 via-transparent to-transparent" aria-hidden="true" />

          <div className="absolute left-3 top-3 z-10 flex max-w-[168px] items-center gap-2 rounded-xl border border-white/70 bg-white/95 px-2.5 py-2 shadow-[0_12px_24px_-18px_rgba(28,42,26,0.45)] backdrop-blur-sm sm:left-5 sm:top-5 sm:max-w-[200px] sm:gap-2.5 sm:px-3 sm:py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF3C8] text-[#4E7A00] sm:h-9 sm:w-9">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[12px] font-semibold leading-tight text-[#1F2D1D] sm:text-[13px]">Verified farmer groups</span>
              <span className="mt-0.5 block text-[10px] leading-snug text-[#66735F] sm:text-[11px]">Reviewed by admin before listing</span>
            </span>
          </div>

          <div className="absolute bottom-4 right-3 z-10 flex max-w-[162px] items-center gap-2 rounded-xl border border-white/70 bg-white/95 px-2.5 py-2 shadow-[0_12px_24px_-18px_rgba(28,42,26,0.45)] backdrop-blur-sm sm:bottom-6 sm:right-5 sm:max-w-[194px] sm:gap-2.5 sm:px-3 sm:py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF3C8] text-[#4E7A00] sm:h-9 sm:w-9">
              <Scale className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[12px] font-semibold leading-tight text-[#1F2D1D] sm:text-[13px]">Pre-order by kg</span>
              <span className="mt-0.5 block text-[10px] leading-snug text-[#66735F] sm:text-[11px]">Reserve the exact amount you need</span>
            </span>
          </div>
        </div>

        <div className="relative z-10 -mt-6 rounded-t-[2rem] bg-[#FBF7EE] px-5 pb-8 pt-7 sm:px-8 sm:pb-10 sm:pt-8">
          <p className="inline-flex items-center rounded-full bg-[#EAF3C8] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E7A00] [font-family:var(--font-inter),Inter,sans-serif]">
            Farm-to-home marketplace
          </p>
          <h1
            id="home-hero-heading-mobile"
            className="mt-5 max-w-[360px] text-[2.2rem] font-bold leading-[1.06] tracking-[-0.02em] text-[#1F2D1D] [font-family:var(--font-display),Plus_Jakarta_Sans,Inter,sans-serif] sm:max-w-[520px] sm:text-[3.1rem]"
          >
            From Farm <span className="text-[#4E7A00]">Harvest</span>
            <span className="block">to Your Home</span>
          </h1>
          <p className="mt-5 max-w-[34rem] text-[1.05rem] leading-[1.75] text-[#5E6B5C] [font-family:var(--font-inter),Inter,sans-serif] sm:text-lg">
            KrishiHaat connects you with verified farmer groups across Bangladesh. See the farm,
            district, harvest date, and price before you place a pre-order by kilogram.
          </p>
          <div className="mt-8 flex flex-col gap-4">
            <Link
              href="/batches"
              prefetch={false}
              className="inline-flex h-14 w-full items-center justify-center rounded-full bg-[#7FB903] px-6 text-[1.05rem] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(127,185,3,0.75)] transition-colors duration-200 hover:bg-[#6FA300] [font-family:var(--font-inter),Inter,sans-serif]"
            >
              Browse Harvest Batches
            </Link>
            <Link
              href="/about"
              prefetch={false}
              className="inline-flex h-14 w-full items-center justify-center rounded-full bg-[#EEBB3B] px-6 text-[1.05rem] font-semibold text-[#2B2410] shadow-[0_14px_30px_-16px_rgba(238,187,59,0.85)] transition-colors duration-200 hover:bg-[#E4AE24] [font-family:var(--font-inter),Inter,sans-serif]"
            >
              About KrishiHaat
            </Link>
          </div>

          <ul className="mt-8 grid gap-5 rounded-[1.5rem] border border-[#EFEBDD] bg-[#FEFDF8]/95 p-5 shadow-[0_20px_40px_-28px_rgba(62,119,31,0.28)] sm:grid-cols-2 sm:p-6">
            {trustPoints.map(({ icon: Icon, label, detail }) => (
              <li key={label} className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF3C8] text-[#4E7A00]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#1F2D1D] [font-family:var(--font-display),Plus_Jakarta_Sans,Inter,sans-serif]">{label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-[#66735F] [font-family:var(--font-inter),Inter,sans-serif]">{detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        aria-labelledby="home-hero-heading"
        className="relative mx-auto hidden w-full max-w-[1280px] overflow-hidden bg-cream bg-cover bg-no-repeat [background-position:center] pb-14 sm:pb-16 lg:block lg:[background-position:center_62%]"
        style={HERO_BACKGROUND}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#FCFAF2_0%,#FCFAF2_36%,rgba(252,250,242,0.97)_43%,rgba(252,250,242,0.85)_48%,rgba(252,250,242,0.55)_54%,rgba(252,250,242,0.2)_61%,rgba(252,250,242,0)_69%)] lg:bg-[linear-gradient(90deg,#FCFAF2_0px,#FCFAF2_420px,rgba(252,250,242,0.97)_500px,rgba(252,250,242,0.9)_570px,rgba(252,250,242,0.6)_640px,rgba(252,250,242,0.22)_720px,rgba(252,250,242,0)_800px)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] hidden h-32 bg-gradient-to-b from-cream via-cream/85 to-transparent lg:block"
          aria-hidden="true"
        />

        <div className="public-container relative z-10">
          <div className="relative overflow-hidden">
            <div className="relative z-10 px-5 pb-56 pt-8 sm:px-8 sm:pb-64 sm:pt-12 lg:px-12 lg:pb-28 lg:pt-12 xl:px-14">
              <div className="max-w-xl lg:max-w-[580px]">
                <motion.p
                  className="inline-flex items-center gap-2 rounded-full bg-[#E8F4DD] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2F6A1F] sm:text-xs"
                  {...entrance(0)}
                >
                  Farm-to-home marketplace
                </motion.p>
                <motion.h1
                  id="home-hero-heading"
                  className="mt-5 text-[1.95rem] font-bold leading-[1.07] tracking-[-0.01em] text-[#1F2D1D] [font-family:var(--font-serif-display),Georgia,serif] sm:text-[3rem] lg:text-[2.5rem] xl:text-[3rem]"
                  {...entrance(0.05)}
                >
                  From Farm <span className="text-[#3E771F]">Harvest</span>
                  <span className="block">to Your Home</span>
                </motion.h1>
                <motion.p
                  className="mt-5 max-w-lg text-base leading-relaxed text-[#5E6B5C] sm:text-lg"
                  {...entrance(0.1)}
                >
                  KrishiHaat connects you with verified farmer groups across Bangladesh. See the farm,
                  district, harvest date, and price before you place a pre-order by kilogram.
                </motion.p>
                <motion.div className="mt-7 flex flex-wrap items-center gap-3" {...entrance(0.15)}>
                  <Link
                    href="/batches"
                    prefetch={false}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#3E771F] px-5 text-[15px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(62,119,31,0.8)] transition-colors duration-200 hover:bg-[#2F5D17] sm:h-[52px] sm:px-6 sm:text-base xl:px-7"
                  >
                    Browse Harvest Batches
                  </Link>
                  <Link
                    href="/about"
                    prefetch={false}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#EEBB3B] px-5 text-[15px] font-semibold text-[#2B2410] shadow-[0_14px_30px_-16px_rgba(238,187,59,0.9)] transition-colors duration-200 hover:bg-[#E4AE24] sm:h-[52px] sm:px-6 sm:text-base xl:px-7"
                  >
                    About KrishiHaat
                  </Link>
                </motion.div>
              </div>
            </div>

            {floatingCards.map(({ icon: Icon, title, detail, position, iconClass }) => (
              <div
                key={title}
                className={`absolute z-20 hidden items-center gap-3 rounded-2xl border border-[#EFEBDE] bg-white/95 px-4 py-3 shadow-[0_18px_40px_-22px_rgba(28,42,26,0.45)] backdrop-blur-sm lg:flex ${position}`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconClass}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#1C2A1A]">{title}</span>
                  <span className="block text-xs leading-snug text-[#66735F]">{detail}</span>
                </span>
              </div>
            ))}


            <motion.ul
              className="relative z-10 mx-4 mb-4 grid gap-5 rounded-[1.5rem] border border-[#EFEBDD] bg-[#FEFDF8]/95 p-5 shadow-[0_24px_50px_-32px_rgba(62,119,31,0.38)] backdrop-blur-sm sm:mx-6 sm:mb-6 sm:grid-cols-2 sm:p-6 lg:mx-8 lg:mb-8 xl:grid-cols-4 xl:gap-0 xl:px-2 xl:py-6"
              {...(shouldReduceMotion
                ? { initial: false }
                : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.45, delay: 0.28 } })}
            >
              {trustPoints.map(({ icon: Icon, label, detail }) => (
                <li
                  key={label}
                  className="flex items-center gap-3.5 xl:border-l xl:border-[#EFEBDD] xl:px-6 xl:first:border-l-0"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E9F2DE] text-[#3E771F]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-[#1C2A1A]">{label}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-[#66735F]">{detail}</span>
                  </span>
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-cream/65 to-cream"
          aria-hidden="true"
        />
      </section>
    </>
  );
}


