import Link from 'next/link';
import { Leaf } from 'lucide-react';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { buttonStyles } from '@/components/ui/button';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[60vh] bg-section-green/30">
        <div className="public-container flex min-h-[60vh] items-center justify-center py-16">
          <div className="w-full max-w-xl rounded-card border border-line bg-surface p-8 text-center shadow-soft sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
              <Leaf className="h-8 w-8" aria-hidden="true" />
            </div>
            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">404</p>
            <h1 className="mt-3 font-display text-3xl font-bold text-brand-deep sm:text-4xl">This field is empty</h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
              The page you are looking for could not be found. It may have been moved, or the link might be incorrect.
            </p>
            <div className="mt-8">
              <Link href="/" prefetch={false} className={buttonStyles({ variant: 'primary' })}>
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
