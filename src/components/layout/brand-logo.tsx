import Link from 'next/link';
import { Leaf, ShoppingBasket } from 'lucide-react';

import { BRAND } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  inverted?: boolean;
}

export function BrandLogo({ className, inverted = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn('inline-flex items-center gap-2.5', className)}
      aria-label={`${BRAND.name} home`}
    >
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-deep text-white">
        <ShoppingBasket className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
        <Leaf
          className="absolute -right-0.5 -top-0.5 h-4 w-4 text-brand-fresh"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      </span>
      <span
        className={cn(
          'font-display text-xl font-bold tracking-tight',
          inverted ? 'text-white' : 'text-brand-deep',
        )}
      >
        {BRAND.name}
      </span>
    </Link>
  );
}
