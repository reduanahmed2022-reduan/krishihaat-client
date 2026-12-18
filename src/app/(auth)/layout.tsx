'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { BrandLogo } from '@/components/layout/brand-logo';
import { buttonStyles } from '@/components/ui/button';

const links = [
  { href: '/', label: 'Home' },
  { href: '/batches', label: 'Harvest Batches' },
  { href: '/about', label: 'About' },
  { href: '/ai-assistant', label: 'AI Assistant' },
];

function AuthNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const onRegister = pathname === '/register';
  const cta = onRegister
    ? { href: '/login', label: 'Log in' }
    : { href: '/register', label: 'Register' };

  return (
    <header className="border-b border-line/70 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo showTagline className="shrink-0" />
        <nav className="hidden items-center gap-5 md:flex" aria-label="Primary">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={false}
              className="text-sm font-medium text-muted transition hover:text-brand-deep"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block">
          <Link href={cta.href} prefetch={false} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
            {cta.label}
          </Link>
        </div>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line text-ink md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="auth-mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {open ? (
              <>
                <path d="M6 6l12 12" />
                <path d="M18 6 6 18" />
              </>
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </div>
      {open ? (
        <div id="auth-mobile-nav" className="border-t border-line/70 bg-cream px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile primary">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                prefetch={false}
                onClick={() => setOpen(false)}
                className="rounded-control px-2 py-2.5 text-sm font-medium text-muted hover:bg-section-green hover:text-brand-deep"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href={cta.href}
              prefetch={false}
              onClick={() => setOpen(false)}
              className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'mt-2 w-full' })}
            >
              {cta.label}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-cream">
      <AuthNavbar />
      <main>{children}</main>
    </div>
  );
}
