'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { AuthShell } from '@/components/auth/auth-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, buttonStyles } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginValues = z.infer<typeof loginSchema>;

function safeNextPath(value: string | null): string {
  if (!value) return '/';
  if (!value.startsWith('/') || value.startsWith('//')) return '/';
  return value;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get('next'));
  const { user, isPending } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (!isPending && user) {
      router.replace(nextPath);
    }
  }, [isPending, nextPath, router, user]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);

    const { error } = await authClient.signIn.email({
      email: values.email.trim(),
      password: values.password,
      callbackURL: nextPath,
    });

    if (error) {
      const message = error.message ?? 'Login failed. Please check your details.';
      setServerError(message);
      toast.error(message);
      return;
    }

    toast.success('Logged in successfully.');
    router.replace(nextPath);
    router.refresh();
  });

  const handleGoogleLogin = async () => {
    setServerError(null);
    setIsGoogleLoading(true);

    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${window.location.origin}${nextPath}`,
    });

    if (error) {
      const message = error.message ?? 'Google login could not be started.';
      setServerError(message);
      toast.error(message);
      setIsGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Log in to KrishiHaat"
      description="Access your dashboard and harvest pre-orders."
      footer={
        <p className="text-sm text-muted">
          New to KrishiHaat?{' '}
          <Link href="/register" prefetch={false} className={buttonStyles({ variant: 'ghost', size: 'sm', className: 'px-1' })}>
            Create an account
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <Field label="Email" error={errors.email?.message}>
          <input
            className={inputClass(errors.email?.message)}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register('email')}
          />
        </Field>

        <Field label="Password" error={errors.password?.message}>
          <div className="relative">
            <input
              className={`${inputClass(errors.password?.message)} pr-11`}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </Field>

        {serverError && (
          <p className="rounded-control border border-danger/20 bg-danger/5 px-3 py-2.5 text-sm text-danger" role="alert">
            {serverError}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isSubmitting || isGoogleLoading || isPending}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted">or</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full gap-3"
        onClick={handleGoogleLogin}
        disabled={isSubmitting || isGoogleLoading || isPending}
      >
        <GoogleMark className="h-5 w-5 shrink-0" />
        <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
      </Button>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<section className="public-container py-16"><div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-8 text-sm text-muted">Loading...</div></section>}>
      <LoginForm />
    </Suspense>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {error && <span className="block text-xs text-danger" role="alert">{error}</span>}
    </label>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.305-.984 2.412-2.097 3.152v2.62h3.388c1.983-1.826 3.127-4.52 3.127-7.716 0-.744-.067-1.46-.191-2.011Z" />
      <path fill="#34A853" d="M12.015 22c2.835 0 5.214-.94 6.952-2.25l-3.388-2.62c-.94.63-2.143 1.004-3.564 1.004-2.741 0-5.064-1.852-5.894-4.34H2.617v2.704A9.996 9.996 0 0 0 12.015 22Z" />
      <path fill="#FBBC05" d="M6.121 13.794A6.01 6.01 0 0 1 5.809 12c0-.622.107-1.225.312-1.794V7.502H2.617A9.996 9.996 0 0 0 1.56 12c0 1.614.386 3.141 1.057 4.498l3.504-2.704Z" />
      <path fill="#EA4335" d="M12.015 5.866c1.542 0 2.926.53 4.015 1.569l3.013-3.013C17.224 2.72 14.846 1.7 12.015 1.7A9.996 9.996 0 0 0 2.617 7.502l3.504 2.704c.83-2.488 3.153-4.34 5.894-4.34Z" />
    </svg>
  );
}

function inputClass(hasError?: string): string {
  return `w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 transition focus:border-brand-primary/40 focus:bg-surface focus:outline-none focus:ring-4 focus:ring-brand-primary/10 ${
    hasError ? 'border-danger/70 bg-danger/[0.02]' : 'border-line'
  }`;
}
