import Link from 'next/link';

import { BRAND } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/krishihaat-logo.webp"
      alt=""
      aria-hidden="true"
      className={cn('block object-contain', className)}
      draggable={false}
    />
  );
}

export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn('inline-flex items-center', className)}
      aria-label={`${BRAND.name} home`}
    >
      <LogoMark className="h-10 w-auto sm:h-11" />
      {showTagline ? (
        <span className="sr-only">Farm to Home</span>
      ) : null}
    </Link>
  );
}
