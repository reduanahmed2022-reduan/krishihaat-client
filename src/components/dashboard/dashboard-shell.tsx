'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Home,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ReceiptText,
  ShoppingBasket,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

import { BrandLogo, LogoMark } from '@/components/layout/brand-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { UserAvatar } from '@/components/shared/user-avatar';
import { buttonStyles } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import type { Role } from '@/lib/constants';

type NavItem = { href: string; label: string; icon: typeof Home; exact?: boolean };

function navForRole(role: Role): NavItem[] {
  if (role === 'user') {
    return [
      { href: '/dashboard/user', label: 'Overview', icon: LayoutDashboard, exact: true },
      { href: '/dashboard/user/orders', label: 'My Orders', icon: Package },
      { href: '/dashboard/user/payments', label: 'Payment History', icon: ReceiptText },
      { href: '/dashboard/profile', label: 'Profile', icon: UserRound },
    ];
  }
  if (role === 'operator') {
    return [
      { href: '/dashboard/operator', label: 'Overview', icon: LayoutDashboard, exact: true },
      { href: '/dashboard/operator/add-batch', label: 'Add Batch', icon: PlusCircle },
      { href: '/dashboard/operator/my-batches', label: 'My Batches', icon: ClipboardList },
      { href: '/dashboard/operator/orders', label: 'Orders', icon: Package },
      { href: '/dashboard/operator/payments', label: 'Payments / Earnings', icon: ReceiptText },
      { href: '/dashboard/profile', label: 'Profile', icon: UserRound },
      { href: '/', label: 'Home', icon: Home, exact: true },
    ];
  }
  return [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/admin/crops', label: 'Manage Crops', icon: Leaf },
    { href: '/dashboard/admin/users', label: 'Manage Users', icon: Users },
    { href: '/dashboard/admin/batches', label: 'All Batches', icon: ShoppingBasket },
    { href: '/dashboard/admin/orders', label: 'All Orders', icon: Package },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: ReceiptText },
    { href: '/dashboard/profile', label: 'Profile', icon: UserRound },
    { href: '/', label: 'Home', icon: Home, exact: true },
  ];
}

function isActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function roleLabel(role: Role): string {
  if (role === 'operator') return 'Operator';
  if (role === 'admin') return 'Admin';
  return 'Buyer';
}

export function DashboardShell({
  children,
  allowRoles,
  title,
}: {
  children: React.ReactNode;
  allowRoles: Role[];
  title: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending, error, refetch } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [restoreTimedOut, setRestoreTimedOut] = useState(false);

  useEffect(() => {
    if (!isPending) {
      setRestoreTimedOut(false);
      return;
    }
    const timer = window.setTimeout(() => setRestoreTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [isPending]);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      const current = typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : (pathname || '/dashboard/profile');
      const next = encodeURIComponent(current || '/dashboard/profile');
      router.replace(`/login?next=${next}`);
    }
  }, [isPending, pathname, router, user]);

  useEffect(() => {
    setMobileOpen(false);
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
    router.replace('/');
    router.refresh();
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-cream">
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="w-full max-w-md rounded-card border border-line bg-surface p-8 text-center shadow-soft">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-section-green border-t-brand-primary" aria-hidden="true" />
            <p className="mt-4 text-sm font-medium text-brand-deep">Loading your dashboard...</p>
            <p className="mt-1 text-sm text-muted">Please wait while we restore your session.</p>
            {restoreTimedOut ? (
              <div className="mt-5 space-y-3">
                <p className="text-sm text-muted">
                  Session restore is taking longer than expected. You can retry or log in again.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button type="button" className={buttonStyles({ size: 'sm' })} onClick={() => { void refetch(); }}>
                    Try again
                  </button>
                  <Link href={`/login?next=${encodeURIComponent(pathname || '/dashboard/profile')}`} prefetch={false} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
                    Go to login
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="min-h-screen bg-cream">
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="w-full max-w-md rounded-card border border-line bg-surface p-8 text-center shadow-soft">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-warning">Session check failed</p>
            <h2 className="mt-2 font-display text-xl font-semibold text-brand-deep">We could not restore your session</h2>
            <p className="mt-2 text-sm text-muted">Please try again or log in to continue.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className={buttonStyles({ size: 'sm' })} onClick={() => { void refetch(); }}>
                Try again
              </button>
              <Link href={`/login?next=${encodeURIComponent(pathname || '/dashboard/profile')}`} prefetch={false} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
                Go to login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-cream">
        <div className="flex min-h-screen items-center justify-center px-4">
          <p className="text-sm text-muted">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  const navItems = navForRole(user.role);
  const allowed = allowRoles.includes(user.role);

  return (
    <div className="min-h-screen bg-cream">
      <div className="flex min-h-screen">
        {mobileOpen ? (
          <button
            type="button"
            aria-label="Close sidebar menu"
            className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        ) : null}

        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-50 border-r border-[#BFEAF2] bg-[#E0F7FA] text-[#073B4C] transition-[transform,width] duration-200 lg:sticky lg:top-0 lg:h-screen lg:self-start lg:translate-x-0',
            collapsed ? 'w-72 lg:w-20' : 'w-72',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex h-full max-h-screen flex-col">
            <div className={cn('flex items-center gap-3 border-b border-[#BFEAF2] py-5', collapsed ? 'justify-center px-3 lg:px-2' : 'justify-between px-5')}>
              <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
                <BrandLogo />
              </div>
              <Link href="/" prefetch={false} aria-label="KrishiHaat home" className={cn('hidden', collapsed && 'lg:inline-flex')}>
                <LogoMark className="h-10 w-10" />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="hidden h-10 w-10 items-center justify-center rounded-control border border-[#BFEAF2] text-[#073B4C] hover:bg-[#BFF3FB] lg:inline-flex"
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  onClick={() => setCollapsed((v) => !v)}
                >
                  {collapsed ? <ChevronRight className="h-5 w-5" aria-hidden="true" /> : <ChevronLeft className="h-5 w-5" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-[#BFEAF2] text-[#073B4C] lg:hidden"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className={cn('border-b border-[#BFEAF2] py-4', collapsed ? 'px-3 lg:px-2' : 'px-5')}>
              <p className={cn('text-xs font-semibold uppercase tracking-[0.18em] text-[#073B4C]/70', collapsed && 'lg:hidden')}>Dashboard</p>
              <div className={cn('mt-3 flex items-center gap-3', collapsed && 'lg:justify-center')}>
                <UserAvatar src={user.image} name={user.name} className="h-10 w-10 shrink-0 ring-1 ring-[#BFEAF2]" />
                <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
                  <p className="truncate text-sm font-medium text-[#073B4C]">{user.name}</p>
                  <p className="truncate text-xs text-[#073B4C]/75">{roleLabel(user.role)} account</p>
                </div>
              </div>
            </div>

            <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-3" aria-label="Dashboard navigation">
              <div className="space-y-1">
                {navItems.map((item) => {
                  const active = isActive(pathname, item.href, item.exact);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href + item.label}
                      href={item.href}
                      prefetch={false}
                      title={item.label}
                      className={cn(
                        'flex items-center gap-3 rounded-control py-3 text-sm font-medium transition-colors',
                        collapsed ? 'px-3 lg:justify-center lg:px-2' : 'px-3',
                        active ? 'bg-[#06B6D4] text-white' : 'text-[#073B4C] hover:bg-[#BFF3FB] hover:text-[#073B4C]',
                      )}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span className={cn(collapsed && 'lg:hidden')}>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </nav>

            <div className={cn('mt-auto border-t border-[#BFEAF2] p-4', collapsed && 'lg:px-2')}>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title={loggingOut ? 'Logging out...' : 'Logout'}
                className={cn(
                  'flex w-full items-center gap-3 rounded-control border border-[#BFEAF2] bg-white px-3 py-3 text-sm font-semibold text-[#073B4C] transition-colors hover:bg-[#BFF3FB] disabled:cursor-not-allowed disabled:opacity-60',
                  collapsed && 'lg:justify-center lg:px-2',
                )}
              >
                <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className={cn(collapsed && 'lg:hidden')}>{loggingOut ? 'Logging out...' : 'Logout'}</span>
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line text-brand-deep lg:hidden"
                  aria-label="Open dashboard menu"
                  onClick={() => setMobileOpen(true)}
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <Link href="/" prefetch={false} className="hidden shrink-0 items-center justify-center sm:inline-flex" aria-label="KrishiHaat home">
                  <LogoMark className="h-16 w-auto sm:h-20" />
                </Link>
                <div>
                  <h1 className="font-display text-xl font-semibold text-brand-deep sm:text-2xl">{title}</h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link href="/" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'hidden sm:inline-flex' })}>
                  Home
                </Link>
                <div className="flex items-center gap-3 rounded-control border border-line bg-surface px-3 py-2">
                  <UserAvatar src={user.image} name={user.name} className="h-9 w-9" textClassName="text-sm" />
                  <div className="hidden min-w-0 sm:block">
                    <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                    <p className="text-xs text-muted">{roleLabel(user.role)}</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="bg-[#F7FBFC] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {allowed ? (
              children
            ) : (
              <div className="mx-auto max-w-2xl rounded-card border border-line bg-surface p-8 shadow-soft">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-warning">Access restricted</p>
                <h2 className="mt-2 text-2xl font-bold text-brand-deep">This dashboard area is not for your role</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Your account is signed in as {roleLabel(user.role).toLowerCase()}. You can continue from your profile.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/dashboard/profile" prefetch={false} className={buttonStyles()}>
                    Go to profile
                  </Link>
                  <Link href="/" prefetch={false} className={buttonStyles({ variant: 'secondary' })}>
                    Go home
                  </Link>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

