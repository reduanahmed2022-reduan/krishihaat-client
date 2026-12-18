'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, LogOut, Menu, UserRound, X, LayoutDashboard } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { BrandLogo } from '@/components/layout/brand-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { UserAvatar } from '@/components/shared/user-avatar';
import { buttonStyles } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import type { Role } from '@/lib/constants';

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

function roleLabel(role: Role): string {
  if (role === 'operator') return 'Operator';
  if (role === 'admin') return 'Admin';
  return 'Buyer';
}

function dashboardHref(role: Role): string {
  if (role === 'user') return '/dashboard/user';
  if (role === 'operator') return '/dashboard/operator';
  return '/dashboard/profile';
}

interface NavigationItemViewProps {
  item: NavigationItem;
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}

function NavigationItemView({ item, pathname, mobile = false, onNavigate }: NavigationItemViewProps) {
  if (item.type === 'disabled') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-control px-3 py-2 text-sm font-medium text-muted/70',
          mobile && 'w-full justify-between',
        )}
        aria-disabled="true"
        title={item.note}
      >
        <span>{item.label}</span>
        <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
          Soon
        </span>
      </span>
    );
  }

  const active = isActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      prefetch={false}
      onClick={onNavigate}
      className={cn(
        'inline-flex items-center rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150',
        active ? 'bg-section-green text-brand-deep' : 'text-muted hover:bg-cream hover:text-brand-deep',
        mobile && 'w-full',
      )}
      aria-current={active ? 'page' : undefined}
    >
      {item.label}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current) return;
      if (event.target instanceof Node && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setLoggingOut(true);
    const { error } = await authClient.signOut();
    setLoggingOut(false);

    if (error) {
      toast.error(error.message ?? 'Logout failed. Please try again.');
      return;
    }

    toast.success('Logged out successfully.');
    setMobileOpen(false);
    setMenuOpen(false);
    router.replace('/');
    router.refresh();
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-content items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navigationItems.map((item) => (
            <NavigationItemView key={item.label} item={item} pathname={pathname} />
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <span className="text-sm text-muted">Checking session...</span>
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex items-center gap-3 rounded-control border border-line bg-cream px-3 py-2 text-left transition-colors hover:border-brand-primary/30"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <UserAvatar src={user.image} name={user.name} className="h-8 w-8" textClassName="text-xs" />
                <span className="max-w-36 truncate text-sm font-medium text-ink">{user.name}</span>
                <ChevronDown className={cn('h-4 w-4 text-muted transition-transform', menuOpen && 'rotate-180')} aria-hidden="true" />
              </button>

              {menuOpen ? (
                <div className="absolute right-0 mt-2 w-64 rounded-card border border-line bg-surface p-2 shadow-soft" role="menu">
                  <div className="border-b border-line px-3 py-3">
                    <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                    <p className="mt-1 truncate text-xs text-muted">{user.email}</p>
                    <span className="mt-2 inline-flex rounded-full bg-section-green px-2.5 py-1 text-[11px] font-semibold text-brand-deep">
                      {roleLabel(user.role)}
                    </span>
                  </div>
                  <div className="py-1">
                    <Link href={dashboardHref(user.role)} prefetch={false} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-control px-3 py-2 text-sm text-ink hover:bg-cream" role="menuitem">
                      <LayoutDashboard className="h-4 w-4 text-muted" aria-hidden="true" /> Dashboard
                    </Link>
                    <Link href="/dashboard/profile" prefetch={false} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-control px-3 py-2 text-sm text-ink hover:bg-cream" role="menuitem">
                      <UserRound className="h-4 w-4 text-muted" aria-hidden="true" /> Profile
                    </Link>
                  </div>
                  <div className="border-t border-line pt-1">
                    <button type="button" onClick={handleLogout} disabled={loggingOut} className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-sm text-danger hover:bg-danger/5 disabled:opacity-60" role="menuitem">
                      <LogOut className="h-4 w-4" aria-hidden="true" /> {loggingOut ? 'Logging out...' : 'Logout'}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link href="/login" prefetch={false} className={buttonStyles({ variant: 'ghost' })}>
                Login
              </Link>
              <Link href="/register" prefetch={false} className={buttonStyles()}>
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line text-brand-deep lg:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((value) => !value)}
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen ? (
        <div id="mobile-navigation" className="border-t border-line bg-surface lg:hidden">
          <nav className="mx-auto flex max-w-content flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile navigation">
            {navigationItems.map((item) => (
              <NavigationItemView key={item.label} item={item} pathname={pathname} mobile onNavigate={closeMobile} />
            ))}

            <div className="mt-3 border-t border-line pt-3">
              {isPending ? (
                <span className="px-3 py-2 text-sm text-muted">Checking session...</span>
              ) : user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 px-3 py-2">
                    <UserAvatar src={user.image} name={user.name} className="h-10 w-10" textClassName="text-sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                      <p className="text-xs text-muted">{roleLabel(user.role)}</p>
                    </div>
                  </div>
                  <Link href={dashboardHref(user.role)} prefetch={false} onClick={closeMobile} className={buttonStyles({ variant: 'secondary', className: 'w-full' })}>
                    Dashboard
                  </Link>
                  <Link href="/dashboard/profile" prefetch={false} onClick={closeMobile} className={buttonStyles({ variant: 'ghost', className: 'w-full' })}>
                    Profile
                  </Link>
                  <button type="button" onClick={handleLogout} disabled={loggingOut} className={buttonStyles({ variant: 'ghost', className: 'w-full text-danger hover:bg-danger/5 hover:text-danger' })}>
                    {loggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href="/login" prefetch={false} onClick={closeMobile} className={buttonStyles({ variant: 'secondary', className: 'w-full' })}>
                    Login
                  </Link>
                  <Link href="/register" prefetch={false} onClick={closeMobile} className={buttonStyles({ className: 'w-full' })}>
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
