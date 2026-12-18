import Link from 'next/link';

import { BRAND } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  inverted?: boolean;
  showTagline?: boolean;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="24" cy="24" r="22" fill="currentColor" fillOpacity="0.12" />
      <path
        d="M24 10C24 10 16.5 16 16.5 23.5C16.5 28.7467 19.7533 32 24 32C28.2467 32 31.5 28.7467 31.5 23.5C31.5 16 24 10 24 10Z"
        fill="currentColor"
      />
      <path
        d="M24 32V38"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M19 36.5C21 35 22.5 34.2 24 34.2C25.5 34.2 27 35 29 36.5"
        stroke="#C89A3A"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M24 16V28"
        stroke="#FAF8F3"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M24 21.5C21.8 20.2 20.2 20 18.8 20.4"
        stroke="#FAF8F3"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M24 24.5C26.2 23.2 27.8 23 29.2 23.4"
        stroke="#FAF8F3"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({ className, inverted = false, showTagline = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn('inline-flex items-center gap-3', className)}
      aria-label={`${BRAND.name} home`}
    >
      <span
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
          inverted ? 'bg-white/10 text-white ring-1 ring-white/15' : 'bg-brand-deep text-white',
        )}
      >
        <LogoMark className="h-8 w-8" />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            'block font-display text-xl font-bold tracking-tight leading-none',
            inverted ? 'text-white' : 'text-brand-deep',
          )}
        >
          {BRAND.name}
        </span>
        {showTagline ? (
          <span
            className={cn(
              'mt-1 block text-[11px] font-medium uppercase tracking-[0.22em]',
              inverted ? 'text-white/70' : 'text-muted',
            )}
          >
            Farm to Home
          </span>
        ) : null}
      </span>
    </Link>
  );
}
