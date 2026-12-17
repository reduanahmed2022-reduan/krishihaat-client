'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { BrandLogo } from '@/components/layout/brand-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { buttonStyles } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

type NavigationItem =
  | { type: 'link'; href: string; label: string }
  | { type: 'disabled'; label: string; note: string };

const navigationItems: NavigationItem[] = [
  { type: 'link', href: '/', label: 'Home' },
  { type: 'link', href: '/batches', label: 'Harvest Batches' },
  { type: 'disabled', label: 'AI Assistant', note: 'Available in a later phase' },
  { type: 'link', href: '/about', label: 'About' },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

interface NavigationItemViewProps {
  item: NavigationItem;
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}

function NavigationItemView({ item, pathname, mobile = false, onNavigate }: NavigationItemViewProps) {
  const spacing = mobile ? 'px-3 py-2.5' : 'px-3 py-2';

  if (item.type === 'disabled') {
    return (
      <span
        aria-disabled="true"
        aria-label={`${item.label}: ${item.note}`}
        title={item.note}
        className={cn(
          'rounded-control text-sm font-medium text-muted/60',
          spacing,
          mobile ? 'block' : 'inline-flex items-center',
        )}
      >
        {item.label}
      </span>
    );
  }

  const active = isActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      prefetch={false}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'rounded-control text-sm font-medium text-muted transition-colors hover:bg-section-green hover:text-brand-deep',
        spacing,
        mobile ? 'block' : 'inline-flex items-center',
        active && 'bg-section-green text-brand-deep',
      )}
    >
      {item.label}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const { error } = await authClient.signOut();
    setIsLoggingOut(false);

    if (error) {
      toast.error(error.message ?? 'Logout failed. Please try again.');
      return;
    }

    toast.success('Logged out successfully.');
    setIsMenuOpen(false);
    router.replace('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <div className="public-container flex h-16 items-center justify-between gap-4 sm:h-[4.5rem]">
        <BrandLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navigationItems.map((item) => (
            <NavigationItemView key={item.label} item={item} pathname={pathname} />
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-control bg-section-green" aria-hidden="true" />
          ) : user ? (
            <>
              <span className="max-w-[180px] truncate text-sm font-medium text-brand-deep" title={user.name}>
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className={buttonStyles({ variant: 'secondary', size: 'sm' })}
              >
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
                Login
              </Link>
              <Link href="/register" prefetch={false} className={buttonStyles({ variant: 'primary', size: 'sm' })}>
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line text-brand-deep md:hidden"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {isMenuOpen && (
        <nav id="mobile-navigation" className="border-t border-line bg-cream px-4 py-3 md:hidden" aria-label="Mobile navigation">
          <div className="public-container flex flex-col gap-1">
            {navigationItems.map((item) => (
              <NavigationItemView
                key={item.label}
                item={item}
                pathname={pathname}
                mobile
                onNavigate={() => setIsMenuOpen(false)}
              />
            ))}
            <div className="mt-2 border-t border-line pt-3">
              {isPending ? (
                <div className="h-10 w-full animate-pulse rounded-control bg-section-green" aria-hidden="true" />
              ) : user ? (
                <div className="space-y-3">
                  <p className="px-1 text-sm font-medium text-brand-deep">{user.name}</p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                  >
                    {isLoggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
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
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
