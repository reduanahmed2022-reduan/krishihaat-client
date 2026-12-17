'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

import { BrandLogo } from '@/components/layout/brand-logo';
import { buttonStyles } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navigationLinks = [
  { href: '/', label: 'Home' },
  { href: '/batches', label: 'Harvest Batches' },
  { href: '/ai-assistant', label: 'AI Assistant' },
  { href: '/about', label: 'About' },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <div className="public-container flex h-16 items-center justify-between gap-4 sm:h-18">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch={false}
              className={cn(
                'rounded-control px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-section-green hover:text-brand-deep',
                isActive(pathname, link.href) && 'bg-section-green text-brand-deep',
              )}
              aria-current={isActive(pathname, link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
            Login
          </Link>
          <Link href="/register" prefetch={false} className={buttonStyles({ variant: 'primary', size: 'sm' })}>
            Register
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line text-brand-deep md:hidden"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-line bg-cream px-4 py-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="public-container flex flex-col gap-1">
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className={cn(
                  'rounded-control px-3 py-2.5 text-sm font-medium text-muted hover:bg-section-green hover:text-brand-deep',
                  isActive(pathname, link.href) && 'bg-section-green text-brand-deep',
                )}
                aria-current={isActive(pathname, link.href) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-3">
              <Link
                href="/login"
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className={buttonStyles({ variant: 'secondary', size: 'sm' })}
              >
                Login
              </Link>
              <Link
                href="/register"
                prefetch={false}
                onClick={() => setIsMenuOpen(false)}
                className={buttonStyles({ variant: 'primary', size: 'sm' })}
              >
                Register
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
