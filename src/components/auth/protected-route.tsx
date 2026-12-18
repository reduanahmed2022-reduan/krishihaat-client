'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useAuth } from '@/components/providers/auth-provider';
import { buttonStyles } from '@/components/ui/button';
import type { Role } from '@/lib/constants';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const { user, isPending, error, refetch } = useAuth();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!isPending) {
      setTimedOut(false);
      return;
    }
    const timer = window.setTimeout(() => setTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [isPending]);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      const current = typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '/';
      router.replace(`/login?next=${encodeURIComponent(current)}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace('/');
    }
  }, [allowedRoles, isPending, router, user]);

  if (isPending) {
    return (
      <div className="public-container section-spacing" aria-busy="true" aria-live="polite">
        <p className="text-sm text-muted">Checking your session...</p>
        {timedOut ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className={buttonStyles({ size: 'sm', variant: 'secondary' })} onClick={() => { void refetch(); }}>
              Try again
            </button>
            <Link href="/login" prefetch={false} className={buttonStyles({ size: 'sm' })}>
              Go to login
            </Link>
          </div>
        ) : null}
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="public-container section-spacing">
        <p className="text-sm font-medium text-brand-deep">We could not restore your session.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className={buttonStyles({ size: 'sm', variant: 'secondary' })} onClick={() => { void refetch(); }}>
            Try again
          </button>
          <Link href="/login" prefetch={false} className={buttonStyles({ size: 'sm' })}>
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  if (!user) return null;
  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}
