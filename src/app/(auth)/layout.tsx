'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { BrandLogo } from '@/components/layout/brand-logo';
import { useAuth } from '@/components/providers/auth-provider';
import { UserAvatar } from '@/components/shared/user-avatar';
import { buttonStyles } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import type { Role } from '@/lib/constants';

const links = [
  { href: '/', label: 'Home' },
  { href: '/batches', label: 'Harvest Batches' },
  { href: '/about', label: 'About' },
  { href: '/ai-assistant', label: 'AI Assistant' },
];

function dashboardHref(role: Role): string {
  if (role === 'user') return '/dashboard/user';
  if (role === 'operator') return '/dashboard/operator';
  return '/dashboard/admin';
}

function roleLabel(role: Role): string {
  if (role === 'operator') return 'Operator';
  if (role === 'admin') return 'Admin';
  return 'Buyer';
}

function AuthNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current) return;
      if (event.target instanceof Node && !menuRef.current.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  useEffect(() => { setMenuOpen(false); setOpen(false); }, [pathname]);

  const handleLogout = async () => {
    setLoggingOut(true);
    const { error } = await authClient.signOut();
    setLoggingOut(false);
    if (error) { toast.error(error.message ?? 'Logout failed. Please try again.'); return; }
    toast.success('Logged out successfully.');
    setOpen(false);
    setMenuOpen(false);
    router.replace('/');
    router.refresh();
  };

  const onRegister = pathname === '/register';
  const cta = onRegister ? { href: '/login', label: 'Log in' } : { href: '/register', label: 'Register' };

  return (
    <header className="border-b border-line/70 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo showTagline className="shrink-0" />
        <nav className="hidden items-center gap-5 md:flex" aria-label="Primary">
          {links.map((l) => (
            <Link key={l.href} href={l.href} prefetch={false} className="text-sm font-medium text-muted transition hover:text-brand-deep">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2.5 md:flex">
          {isPending ? (
            <span className="text-sm text-muted">Checking session...</span>
          ) : user ? (
            <>
              <Link href={dashboardHref(user.role)} prefetch={false} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
                Dashboard
              </Link>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-control border border-line bg-surface px-2.5 py-2 text-left transition-colors hover:border-brand-primary/30"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="Open profile menu"
                >
                  <UserAvatar src={user.image} name={user.name} className="h-7 w-7" textClassName="text-[10px]" />
                  <span className="max-w-24 truncate text-sm font-medium text-ink">{user.name}</span>
                </button>
                {menuOpen ? (
                  <div className="absolute right-0 mt-2 w-60 rounded-card border border-line bg-surface p-2 shadow-soft" role="menu">
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
                      <span className="mt-2 inline-flex rounded-full bg-section-green px-2.5 py-1 text-[11px] font-semibold text-brand-deep">{roleLabel(user.role)}</span>
                    </div>
                    <div className="py-1">
                      <Link href="/dashboard/profile" prefetch={false} onClick={() => setMenuOpen(false)} className="block rounded-control px-3 py-2 text-sm text-ink hover:bg-cream" role="menuitem">
                        Profile
                      </Link>
                    </div>
                    <div className="border-t border-line pt-1">
                      <button type="button" onClick={handleLogout} disabled={loggingOut} className="block w-full rounded-control px-3 py-2 text-left text-sm text-danger hover:bg-danger/5 disabled:opacity-60" role="menuitem">
                        {loggingOut ? 'Logging out...' : 'Logout'}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <Link href={cta.href} prefetch={false} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
              {cta.label}
            </Link>
          )}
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
            {open ? (<><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>) : (<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>)}
          </svg>
        </button>
      </div>
      {open ? (
        <div id="auth-mobile-nav" className="border-t border-line/70 bg-cream px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile primary">
            {links.map((l) => (
              <Link key={l.href} href={l.href} prefetch={false} onClick={() => setOpen(false)} className="rounded-control px-2 py-2.5 text-sm font-medium text-muted hover:bg-section-green hover:text-brand-deep">
                {l.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-line pt-2">
              {isPending ? (
                <span className="px-2 py-2 text-sm text-muted">Checking session...</span>
              ) : user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 px-2 py-2">
                    <UserAvatar src={user.image} name={user.name} className="h-9 w-9" textClassName="text-xs" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                      <p className="text-xs text-muted">{roleLabel(user.role)}</p>
                    </div>
                  </div>
                  <Link href={dashboardHref(user.role)} prefetch={false} onClick={() => setOpen(false)} className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                    Dashboard
                  </Link>
                  <Link href="/dashboard/profile" prefetch={false} onClick={() => setOpen(false)} className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'w-full' })}>
                    Profile
                  </Link>
                  <button type="button" onClick={handleLogout} disabled={loggingOut} className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'w-full text-danger hover:bg-danger/5 hover:text-danger' })}>
                    {loggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              ) : (
                <Link href={cta.href} prefetch={false} onClick={() => setOpen(false)} className={buttonStyles({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                  {cta.label}
                </Link>
              )}
            </div>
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
