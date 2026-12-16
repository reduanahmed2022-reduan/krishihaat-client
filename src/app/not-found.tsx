import Link from 'next/link';
import { Sprout } from 'lucide-react';

import { buttonStyles } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="public-container flex min-h-[60vh] items-center justify-center py-16">
      <div className="max-w-lg space-y-5 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-section-green text-brand-deep">
          <Sprout className="h-8 w-8" aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-primary">
          404 · Field not found
        </p>
        <h1 className="text-3xl font-bold text-brand-deep sm:text-4xl">
          This path has not been planted yet
        </h1>
        <p className="text-muted">
          The page you are looking for is unavailable. Head back to the farm gate and continue
          from there.
        </p>
        <Link href="/" className={buttonStyles({ variant: 'primary' })}>
          Back to Home
        </Link>
      </div>
    </section>
  );
}
